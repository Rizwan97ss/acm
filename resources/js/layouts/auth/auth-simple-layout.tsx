import { Link, usePage } from '@inertiajs/react';
import { BookOpenCheck, GraduationCap, ShieldCheck, Users } from 'lucide-react';
import type { ReactNode } from 'react';
import AppLogoIcon from '@/components/app-logo-icon';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

const highlights: { icon: typeof Users; title: string; text: string }[] = [
    {
        icon: GraduationCap,
        title: 'Students & parents',
        text: 'Timetables, lessons, results, fees and messages in one place.',
    },
    {
        icon: BookOpenCheck,
        title: 'Teachers & staff',
        text: 'Attendance, courses, quizzes, grading and HR without the paperwork.',
    },
    {
        icon: ShieldCheck,
        title: 'Secure by default',
        text: 'Two-factor authentication, passkeys and audited sign-ins.',
    },
];

function Brand({ inverted = false }: { inverted?: boolean }): ReactNode {
    const { branding, name } = usePage().props;

    return (
        <Link
            href={home()}
            className={`flex items-center gap-3 ${inverted ? 'text-white' : 'text-foreground'}`}
        >
            <span
                className={`flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl shadow-sm ${
                    inverted
                        ? 'bg-white/15 ring-1 ring-white/25 backdrop-blur'
                        : 'bg-navy-900 text-white dark:bg-navy-700'
                }`}
            >
                {branding?.logoUrl ? (
                    <img
                        src={branding.logoUrl}
                        alt=""
                        className="size-full object-cover"
                    />
                ) : (
                    <AppLogoIcon className="size-5 fill-current" />
                )}
            </span>
            <span className="text-base font-semibold tracking-tight">
                {branding?.name ?? name}
            </span>
        </Link>
    );
}

/**
 * Sign-in pages: a branded panel beside the form on large screens; the form alone,
 * under the school's name, on small ones.
 */
export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const { branding, name } = usePage().props;
    const schoolName = branding?.name ?? name;

    return (
        <div className="grid min-h-svh bg-background lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <aside className="relative hidden overflow-hidden bg-gradient-to-br from-navy-950 via-navy-800 to-royal-700 p-10 text-white lg:flex lg:flex-col xl:p-14">
                <div
                    className="pointer-events-none absolute -top-32 -left-24 size-[26rem] rounded-full bg-gold-400/20 blur-3xl"
                    aria-hidden
                />
                <div
                    className="pointer-events-none absolute -right-32 -bottom-40 size-[30rem] rounded-full bg-sky-400/25 blur-3xl"
                    aria-hidden
                />
                <div
                    className="pointer-events-none absolute inset-0 [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:22px_22px] opacity-[0.07]"
                    aria-hidden
                />

                <div className="relative">
                    <Brand inverted />
                </div>

                <div className="relative my-auto max-w-md py-12">
                    <p className="mb-3 text-sm font-medium tracking-wide text-gold-300 uppercase">
                        Welcome to {schoolName}
                    </p>
                    <h2 className="text-3xl leading-tight font-semibold tracking-tight text-balance xl:text-4xl">
                        Everything your school runs on, in one secure place.
                    </h2>

                    <ul className="mt-10 space-y-6">
                        {highlights.map(
                            ({ icon: Icon, title: heading, text }) => (
                                <li key={heading} className="flex gap-4">
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/20">
                                        <Icon className="size-5 text-gold-300" />
                                    </span>
                                    <span>
                                        <span className="block font-medium">
                                            {heading}
                                        </span>
                                        <span className="mt-0.5 block text-sm text-white/70">
                                            {text}
                                        </span>
                                    </span>
                                </li>
                            ),
                        )}
                    </ul>
                </div>

                <p className="relative text-xs text-white/50">
                    © {new Date().getFullYear()} {schoolName}
                </p>
            </aside>

            <main className="flex flex-col px-4 py-8 sm:px-8 lg:px-12">
                <div className="lg:hidden">
                    <Brand />
                </div>

                <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
                    <div className="mb-8 space-y-2">
                        <h1 className="text-2xl font-semibold tracking-tight">
                            {title}
                        </h1>
                        {description && (
                            <p className="text-sm text-balance text-muted-foreground">
                                {description}
                            </p>
                        )}
                    </div>
                    {children}
                </div>

                <p className="text-center text-xs text-muted-foreground lg:hidden">
                    © {new Date().getFullYear()} {schoolName}
                </p>
            </main>
        </div>
    );
}
