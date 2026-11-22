import { Form, Head } from '@inertiajs/react';
import { ChevronDown, FlaskConical, LogIn, Mail } from 'lucide-react';
import { useRef, useState } from 'react';
import AuthStatus from '@/components/auth-status';
import InputError from '@/components/input-error';
import PasskeyVerify from '@/components/passkey-verify';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type DemoAccount = { role: string; email: string };

type Props = {
    status?: string;
    canResetPassword: boolean;
    demoAccounts?: DemoAccount[];
};

const DEMO_PASSWORD = 'password';

export default function Login({
    status,
    canResetPassword,
    demoAccounts = [],
}: Props) {
    const emailRef = useRef<HTMLInputElement>(null);
    const passwordRef = useRef<HTMLInputElement>(null);
    const [demoOpen, setDemoOpen] = useState(true);

    const signInAs = (account: DemoAccount): void => {
        if (!emailRef.current || !passwordRef.current) {
            return;
        }

        emailRef.current.value = account.email;
        passwordRef.current.value = DEMO_PASSWORD;
        emailRef.current.form?.requestSubmit();
    };

    return (
        <>
            <Head title="Log in" />

            <AuthStatus>{status}</AuthStatus>

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="flex flex-col gap-6"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-5">
                            <div className="grid gap-2">
                                <Label htmlFor="email">Email address</Label>
                                <div className="relative">
                                    <Mail
                                        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                                        aria-hidden
                                    />
                                    <Input
                                        ref={emailRef}
                                        id="email"
                                        type="email"
                                        name="email"
                                        required
                                        autoFocus
                                        tabIndex={1}
                                        autoComplete="email"
                                        placeholder="you@school.edu"
                                        className="h-11 pl-9"
                                        aria-invalid={!!errors.email}
                                    />
                                </div>
                                <InputError message={errors.email} />
                            </div>

                            <div className="grid gap-2">
                                <div className="flex items-center">
                                    <Label htmlFor="password">Password</Label>
                                    {canResetPassword && (
                                        <TextLink
                                            href={request()}
                                            className="ml-auto text-sm"
                                            tabIndex={5}
                                        >
                                            Forgot password?
                                        </TextLink>
                                    )}
                                </div>
                                <PasswordInput
                                    ref={passwordRef}
                                    id="password"
                                    name="password"
                                    required
                                    tabIndex={2}
                                    autoComplete="current-password"
                                    placeholder="Your password"
                                    className="h-11"
                                    aria-invalid={!!errors.password}
                                />
                                <InputError message={errors.password} />
                            </div>

                            <div className="flex items-center gap-3">
                                <Checkbox
                                    id="remember"
                                    name="remember"
                                    tabIndex={3}
                                />
                                <Label
                                    htmlFor="remember"
                                    className="font-normal"
                                >
                                    Keep me signed in on this device
                                </Label>
                            </div>

                            <Button
                                type="submit"
                                size="lg"
                                className="mt-2 h-11 w-full"
                                tabIndex={4}
                                disabled={processing}
                                data-test="login-button"
                            >
                                {processing ? <Spinner /> : <LogIn />}
                                Log in
                            </Button>
                        </div>
                    </>
                )}
            </Form>

            <PasskeyVerify placement="after" />

            <p className="mt-8 text-center text-sm text-muted-foreground">
                No account yet? Ask your school office to create one for you.
            </p>

            {demoAccounts.length > 0 && (
                <section className="mt-8 rounded-xl border border-dashed border-amber-300 bg-amber-50/60 dark:border-amber-800/70 dark:bg-amber-950/20">
                    <button
                        type="button"
                        onClick={() => setDemoOpen((open) => !open)}
                        className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-medium text-amber-900 dark:text-amber-200"
                        aria-expanded={demoOpen}
                    >
                        <FlaskConical className="size-4" />
                        Demo accounts
                        <span className="font-normal text-amber-800/70 dark:text-amber-200/60">
                            · local only, password “{DEMO_PASSWORD}”
                        </span>
                        <ChevronDown
                            className={`ml-auto size-4 transition-transform ${demoOpen ? 'rotate-180' : ''}`}
                        />
                    </button>
                    {demoOpen && (
                        <div className="grid grid-cols-2 gap-2 px-4 pb-4">
                            {demoAccounts.map((account) => (
                                <button
                                    key={account.email}
                                    type="button"
                                    onClick={() => signInAs(account)}
                                    title={account.email}
                                    className="rounded-lg border border-amber-200 bg-background px-3 py-2 text-left text-sm transition-colors hover:border-amber-400 hover:bg-amber-50 focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none dark:border-amber-900/60 dark:hover:bg-amber-950/40"
                                >
                                    <span className="block font-medium">
                                        {account.role}
                                    </span>
                                    <span className="block truncate text-xs text-muted-foreground">
                                        {account.email}
                                    </span>
                                </button>
                            ))}
                        </div>
                    )}
                </section>
            )}
        </>
    );
}

Login.layout = {
    title: 'Welcome back',
    description: 'Log in to your school account to continue.',
};
