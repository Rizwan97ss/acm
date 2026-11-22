<?php

namespace App\Services\Security;

use App\Models\Role;
use App\Models\User;
use App\Services\Settings\SettingsService;

/**
 * Decides whether a user must have two-factor authentication. It can be required for
 * everyone, or only for staff and administrators: anyone holding a role other than
 * student or parent (custom roles count by the system role they inherit from).
 */
class TwoFactorRequirement
{
    /**
     * Roles that are not considered staff.
     */
    public const array COMMUNITY_ROLES = ['student', 'parent'];

    public function __construct(private SettingsService $settings) {}

    public function appliesTo(User $user): bool
    {
        if ($this->settings->get('security.require_two_factor')) {
            return true;
        }

        return (bool) $this->settings->get('security.require_two_factor_staff') && $this->isStaff($user);
    }

    public function isStaff(User $user): bool
    {
        return $user->roles()->with('parent')->get()->contains(
            fn (Role $role): bool => ! in_array($role->slug, self::COMMUNITY_ROLES, true)
                && ! in_array($role->parent?->slug, self::COMMUNITY_ROLES, true),
        );
    }
}
