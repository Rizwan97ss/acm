import { Form, Head, setLayoutProps } from '@inertiajs/react';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { KeyRound, ShieldCheck, Smartphone } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSeparator,
    InputOTPSlot,
} from '@/components/ui/input-otp';
import { Spinner } from '@/components/ui/spinner';
import { OTP_MAX_LENGTH } from '@/hooks/use-two-factor-auth';
import { login } from '@/routes';
import { store } from '@/routes/two-factor/login';

const HALF = OTP_MAX_LENGTH / 2;

export default function TwoFactorChallenge() {
    const [useRecovery, setUseRecovery] = useState(false);
    const [code, setCode] = useState('');

    setLayoutProps(
        useRecovery
            ? {
                  title: 'Use a recovery code',
                  description:
                      'Enter one of the emergency recovery codes you saved when you turned on two-factor authentication. Each code works once.',
              }
            : {
                  title: 'Two-factor authentication',
                  description:
                      'Open your authenticator app and enter the 6-digit code for this account.',
              },
    );

    const toggleMode = (clearErrors: () => void): void => {
        setUseRecovery((value) => !value);
        setCode('');
        clearErrors();
    };

    return (
        <>
            <Head title="Two-factor authentication" />

            <div className="mb-6 flex size-12 items-center justify-center rounded-xl bg-navy-50 text-navy-700 ring-1 ring-navy-100 dark:bg-navy-950 dark:text-navy-200 dark:ring-navy-800">
                {useRecovery ? (
                    <KeyRound className="size-6" />
                ) : (
                    <ShieldCheck className="size-6" />
                )}
            </div>

            <Form
                {...store.form()}
                className="space-y-6"
                resetOnError
                resetOnSuccess={!useRecovery}
            >
                {({ errors, processing, clearErrors, submit }) => (
                    <>
                        {useRecovery ? (
                            <div className="grid gap-2">
                                <Input
                                    name="recovery_code"
                                    type="text"
                                    placeholder="abcde-fghij"
                                    autoComplete="one-time-code"
                                    autoCapitalize="off"
                                    spellCheck={false}
                                    className="h-11 font-mono tracking-wider"
                                    autoFocus
                                    required
                                />
                                <InputError message={errors.recovery_code} />
                            </div>
                        ) : (
                            <div className="grid gap-3">
                                <InputOTP
                                    name="code"
                                    maxLength={OTP_MAX_LENGTH}
                                    value={code}
                                    onChange={setCode}
                                    onComplete={() => submit()}
                                    disabled={processing}
                                    pattern={REGEXP_ONLY_DIGITS}
                                    autoComplete="one-time-code"
                                    containerClassName="justify-center"
                                    autoFocus
                                >
                                    <InputOTPGroup>
                                        {Array.from(
                                            { length: HALF },
                                            (_, i) => (
                                                <InputOTPSlot
                                                    key={i}
                                                    index={i}
                                                    className="size-12 text-lg"
                                                />
                                            ),
                                        )}
                                    </InputOTPGroup>
                                    <InputOTPSeparator />
                                    <InputOTPGroup>
                                        {Array.from(
                                            { length: HALF },
                                            (_, i) => (
                                                <InputOTPSlot
                                                    key={i + HALF}
                                                    index={i + HALF}
                                                    className="size-12 text-lg"
                                                />
                                            ),
                                        )}
                                    </InputOTPGroup>
                                </InputOTP>
                                <InputError
                                    message={errors.code}
                                    className="text-center"
                                />
                                <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                                    <Smartphone className="size-3.5" />
                                    Google Authenticator, Microsoft
                                    Authenticator, 1Password, Authy…
                                </p>
                            </div>
                        )}

                        <Button
                            type="submit"
                            size="lg"
                            className="h-11 w-full"
                            disabled={processing}
                        >
                            {processing && <Spinner />}
                            Verify and continue
                        </Button>

                        <div className="space-y-2 text-center text-sm text-muted-foreground">
                            <p>
                                {useRecovery
                                    ? 'Have your phone again?'
                                    : 'Lost access to your authenticator app?'}{' '}
                                <button
                                    type="button"
                                    className="font-medium text-foreground underline decoration-neutral-300 underline-offset-4 hover:decoration-current dark:decoration-neutral-500"
                                    onClick={() => toggleMode(clearErrors)}
                                >
                                    {useRecovery
                                        ? 'Use an authentication code'
                                        : 'Use a recovery code'}
                                </button>
                            </p>
                            <p>
                                <TextLink href={login()}>
                                    Back to log in
                                </TextLink>
                            </p>
                        </div>
                    </>
                )}
            </Form>
        </>
    );
}
