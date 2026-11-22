import { Form, Head } from '@inertiajs/react';
import { ArrowLeft, Mail, Send } from 'lucide-react';
import AuthStatus from '@/components/auth-status';
import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { login } from '@/routes';
import { email } from '@/routes/password';

export default function ForgotPassword({ status }: { status?: string }) {
    return (
        <>
            <Head title="Forgot password" />

            <AuthStatus>{status}</AuthStatus>

            <Form {...email.form()} className="grid gap-6">
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-2">
                            <Label htmlFor="email">Email address</Label>
                            <div className="relative">
                                <Mail
                                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                                    aria-hidden
                                />
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    autoComplete="email"
                                    autoFocus
                                    required
                                    placeholder="you@school.edu"
                                    className="h-11 pl-9"
                                />
                            </div>
                            <InputError message={errors.email} />
                        </div>

                        <Button
                            size="lg"
                            className="h-11 w-full"
                            disabled={processing}
                            data-test="email-password-reset-link-button"
                        >
                            {processing ? <Spinner /> : <Send />}
                            Email me a reset link
                        </Button>
                    </>
                )}
            </Form>

            <TextLink
                href={login()}
                className="mt-8 inline-flex items-center justify-center gap-1.5 self-center text-sm"
            >
                <ArrowLeft className="size-4" />
                Back to log in
            </TextLink>
        </>
    );
}

ForgotPassword.layout = {
    title: 'Forgot your password?',
    description:
        'Enter the email address on your account and we’ll send you a link to choose a new password.',
};
