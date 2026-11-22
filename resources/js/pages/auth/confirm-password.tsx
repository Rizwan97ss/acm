import { Form, Head } from '@inertiajs/react';
import { LockKeyhole } from 'lucide-react';
import {
    index as confirmOptions,
    store as confirmStore,
} from '@/actions/Laravel/Passkeys/Http/Controllers/PasskeyConfirmationController';
import InputError from '@/components/input-error';
import PasskeyVerify from '@/components/passkey-verify';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { store } from '@/routes/password/confirm';

export default function ConfirmPassword() {
    return (
        <>
            <Head title="Confirm password" />

            <div className="mb-6 flex size-12 items-center justify-center rounded-xl bg-navy-50 text-navy-700 ring-1 ring-navy-100 dark:bg-navy-950 dark:text-navy-200 dark:ring-navy-800">
                <LockKeyhole className="size-6" />
            </div>

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="grid gap-6"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-2">
                            <Label htmlFor="password">Password</Label>
                            <PasswordInput
                                id="password"
                                name="password"
                                placeholder="Your password"
                                autoComplete="current-password"
                                className="h-11"
                                autoFocus
                            />
                            <InputError message={errors.password} />
                        </div>

                        <Button
                            size="lg"
                            className="h-11 w-full"
                            disabled={processing}
                            data-test="confirm-password-button"
                        >
                            {processing && <Spinner />}
                            Confirm password
                        </Button>
                    </>
                )}
            </Form>

            <PasskeyVerify
                routes={{
                    options: confirmOptions(),
                    submit: confirmStore(),
                }}
                label="Confirm with a passkey"
                loadingLabel="Confirming..."
                separator="Or"
                placement="after"
            />
        </>
    );
}

ConfirmPassword.layout = {
    title: 'Confirm it’s you',
    description:
        'This is a secure area. Please confirm your password before continuing.',
};
