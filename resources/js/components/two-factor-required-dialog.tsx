import { Link, router, usePage } from '@inertiajs/react';
import { LogOut, ShieldAlert, ShieldCheck, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { logout } from '@/routes';
import { edit as securitySettings } from '@/routes/security';

const SECURITY_PAGE = 'settings/security';

/**
 * Blocks the app with a dialog that can't be dismissed while the user still has to turn
 * on two-factor authentication. The server keeps every other page and action locked;
 * this explains why and takes them to Security settings.
 */
export default function TwoFactorRequiredDialog() {
    const page = usePage();
    const open =
        page.props.auth.twoFactorSetupRequired &&
        page.component !== SECURITY_PAGE;

    return (
        <Dialog open={open}>
            <DialogContent
                showCloseButton={false}
                onEscapeKeyDown={(event) => event.preventDefault()}
                onPointerDownOutside={(event) => event.preventDefault()}
                onInteractOutside={(event) => event.preventDefault()}
                className="gap-6 sm:max-w-md"
            >
                <DialogHeader className="items-center text-center sm:items-center sm:text-center">
                    <span className="mb-2 flex size-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 ring-1 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-900">
                        <ShieldAlert className="size-7" />
                    </span>
                    <DialogTitle className="text-xl">
                        Turn on two-factor authentication
                    </DialogTitle>
                    <DialogDescription className="text-balance">
                        Your school requires two-factor authentication on every
                        account. Set it up to unlock the app. It takes about a
                        minute.
                    </DialogDescription>
                </DialogHeader>

                <ul className="space-y-3 rounded-xl bg-muted/60 p-4 text-sm">
                    <li className="flex gap-3">
                        <Smartphone className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                        <span>
                            Install an authenticator app such as Google
                            Authenticator, Microsoft Authenticator or Authy.
                        </span>
                    </li>
                    <li className="flex gap-3">
                        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                        <span>
                            Scan the QR code, enter the 6-digit code, and save
                            your recovery codes somewhere safe.
                        </span>
                    </li>
                </ul>

                <DialogFooter className="flex-col gap-2 sm:flex-col">
                    <Button asChild size="lg" className="h-11 w-full">
                        <Link href={securitySettings()}>
                            <ShieldCheck />
                            Set up two-factor authentication
                        </Link>
                    </Button>
                    <Button
                        asChild
                        variant="ghost"
                        className="w-full text-muted-foreground"
                    >
                        <Link
                            href={logout()}
                            as="button"
                            onClick={() => router.flushAll()}
                        >
                            <LogOut />
                            Log out
                        </Link>
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
