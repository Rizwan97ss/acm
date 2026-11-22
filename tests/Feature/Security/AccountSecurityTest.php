<?php

use App\Enums\SettingScope;
use App\Models\AuditLog;
use App\Models\Role;
use App\Models\School;
use App\Models\User;
use App\Services\Settings\SettingsService;

test('deactivated users cannot log in even with the correct password', function () {
    $user = User::factory()->inactive()->create();

    $response = $this->post(route('login.store'), ['email' => $user->email, 'password' => 'password']);

    $response->assertSessionHasErrors('email');
    $this->assertGuest();
});

test('users deactivated mid-session are signed out', function () {
    $user = User::factory()->create();
    $this->actingAs($user);
    $user->update(['is_active' => false]);

    $this->get(route('dashboard'))->assertRedirect(route('login'));

    $this->assertGuest();
});

test('users of a deactivated school are signed out', function () {
    $school = School::factory()->inactive()->create();
    $user = User::factory()->forSchool($school)->create();

    $this->actingAs($user)->get(route('dashboard'))->assertRedirect(route('login'));

    $this->assertGuest();
});

test('users of a deleted school are signed out instead of falling back to the global context', function () {
    $school = School::factory()->create();
    $user = userWithPermissions(['audit_logs.view'], $school);
    $school->delete();

    $this->actingAs($user)->get(route('admin.audit-logs.index'))->assertRedirect(route('login'));

    $this->assertGuest();
});

test('idle sessions expire after the configured timeout', function () {
    app(SettingsService::class)->put(SettingScope::Global, 0, ['security.session_idle_timeout' => 15]);
    $user = User::factory()->create();

    $this->actingAs($user)->get(route('dashboard'))->assertOk();
    $this->travel(16)->minutes();

    $this->get(route('dashboard'))->assertRedirect(route('login'));
    $this->assertGuest();
});

test('users without two-factor authentication are sent to enrol when it is mandatory', function () {
    app(SettingsService::class)->put(SettingScope::Global, 0, ['security.require_two_factor' => true]);

    $this->actingAs(User::factory()->create());

    // The dashboard still loads, but flags the blocking "set up 2FA" dialog…
    $this->get(route('dashboard'))->assertOk()->assertInertia(fn ($page) => $page->where('auth.twoFactorSetupRequired', true));
    // …and every other page, action or JSON request stays locked.
    $this->get(route('profile.edit'))->assertRedirect(route('dashboard'));
    $this->patch(route('profile.update'), ['name' => 'Changed'])->assertRedirect(route('dashboard'));
    $this->getJson(route('profile.edit'))->assertForbidden();

    $this->actingAs(User::factory()->withTwoFactor()->create());
    $this->get(route('dashboard'))->assertOk()->assertInertia(fn ($page) => $page->where('auth.twoFactorSetupRequired', false));
    $this->get(route('profile.edit'))->assertOk();
});

test('users who must enrol can still reach 2FA setup and are told why they were sent there', function () {
    app(SettingsService::class)->put(SettingScope::Global, 0, ['security.require_two_factor' => true]);
    $user = User::factory()->create();

    $this->actingAs($user)
        ->withSession(['auth.password_confirmed_at' => time()])
        ->get(route('security.edit'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->where('twoFactorRequired', true));

    $this->post(route('two-factor.enable'))->assertRedirect();
    $this->getJson(route('two-factor.qr-code'))->assertOk();

    $this->actingAs(User::factory()->withTwoFactor()->create())
        ->withSession(['auth.password_confirmed_at' => time()])
        ->get(route('security.edit'))
        ->assertInertia(fn ($page) => $page->where('twoFactorRequired', false));
});

test('two-factor can be required for staff only, leaving students and parents alone', function () {
    app(SettingsService::class)->put(SettingScope::Global, 0, ['security.require_two_factor_staff' => true]);

    $role = fn (string $slug, ?Role $parent = null): Role => Role::query()->firstOrCreate(
        ['school_id' => null, 'slug' => $slug],
        ['name' => ucfirst($slug), 'is_system' => $parent === null, 'parent_id' => $parent?->id],
    );

    $teacher = User::factory()->withRoles($role('teacher'))->create();
    $student = User::factory()->withRoles($role('student'))->create();
    $parent = User::factory()->withRoles($role('parent'))->create();
    $prefect = User::factory()->withRoles($role('prefect', $role('student')))->create();
    $studentAndTeacher = User::factory()->withRoles([$role('student'), $role('teacher')])->create();

    $this->actingAs($teacher)->get(route('profile.edit'))->assertRedirect(route('dashboard'));
    $this->actingAs($studentAndTeacher)->get(route('profile.edit'))->assertRedirect(route('dashboard'));
    $this->actingAs($student)->get(route('profile.edit'))->assertOk();
    $this->actingAs($parent)->get(route('profile.edit'))->assertOk();
    $this->actingAs($prefect)->get(route('profile.edit'))->assertOk();
    $this->actingAs(User::factory()->withTwoFactor()->withRoles($role('teacher'))->create())->get(route('profile.edit'))->assertOk();
});

test('the login page offers demo accounts only in local development', function () {
    User::factory()->create(['email' => 'teacher@example.com']);

    $this->get(route('login'))->assertInertia(fn ($page) => $page->where('demoAccounts', []));

    app()->detectEnvironment(fn () => 'local');

    $this->get(route('login'))->assertInertia(fn ($page) => $page->where('demoAccounts', [['role' => 'Teacher', 'email' => 'teacher@example.com']]));
});

test('successful logins are audited and recorded on the user', function () {
    $user = User::factory()->create();

    $this->post(route('login.store'), ['email' => $user->email, 'password' => 'password']);

    $this->assertAuthenticatedAs($user);
    expect($user->fresh()->last_login_at)->not->toBeNull();
    $this->assertDatabaseHas('audit_logs', ['event' => 'auth.login', 'user_id' => $user->id]);
});

test('failed logins are audited without the attempted password', function () {
    $user = User::factory()->create();

    $this->post(route('login.store'), ['email' => $user->email, 'password' => 'wrong-password']);

    $log = AuditLog::query()->where('event', 'auth.failed')->sole();
    expect($log->new_values)->toBe(['email' => $user->email])
        ->and(json_encode($log->getAttributes()))->not->toContain('wrong-password');
});

test('audit logs are restricted to the viewer\'s school', function () {
    $school = School::factory()->create();
    $viewer = userWithPermissions(['audit_logs.view'], $school);
    AuditLog::query()->create(['school_id' => $school->id, 'event' => 'own.event']);
    AuditLog::query()->create(['school_id' => School::factory()->create()->id, 'event' => 'foreign.event']);

    $response = $this->actingAs($viewer)->get(route('admin.audit-logs.index'));

    $response->assertOk()->assertInertia(fn ($page) => $page
        ->where('logs.data', fn ($logs) => collect($logs)->pluck('event')->contains('own.event')
            && ! collect($logs)->pluck('event')->contains('foreign.event'))
    );
});

test('audit logs require the audit_logs.view permission', function () {
    $this->actingAs(userWithPermissions(['users.view']))->get(route('admin.audit-logs.index'))->assertForbidden();
});

test('responses carry browser hardening headers, with HSTS only over https', function () {
    $this->get(route('login'))
        ->assertHeader('X-Frame-Options', 'SAMEORIGIN')
        ->assertHeader('X-Content-Type-Options', 'nosniff')
        ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
        ->assertHeaderMissing('Strict-Transport-Security');

    $this->get(str_replace('http://', 'https://', route('login')))
        ->assertHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
});
