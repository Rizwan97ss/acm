import { CircleCheck } from 'lucide-react';
import type { ReactNode } from 'react';

/**
 * A success/info message at the top of an auth form (reset link sent, signed out, …).
 */
export default function AuthStatus({ children }: { children?: ReactNode }) {
    if (!children) {
        return null;
    }

    return (
        <div
            role="status"
            className="mb-6 flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200"
        >
            <CircleCheck className="mt-0.5 size-4 shrink-0" />
            <span>{children}</span>
        </div>
    );
}
