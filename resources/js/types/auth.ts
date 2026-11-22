export type User = {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    two_factor_enabled?: boolean;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
};

export type Auth = {
    user: User;
    permissions: string[];
    roles: string[];
    isSuperAdmin: boolean;
    isPortalUser: boolean;
    unreadNotifications: number;
    /** Minutes of inactivity before sign-out; 0 when disabled. */
    idleTimeout: number;
    /** True while the user must still turn on two-factor authentication. */
    twoFactorSetupRequired: boolean;
};

export type Passkey = {
    id: number;
    name: string;
    authenticator: string | null;
    created_at_diff: string;
    last_used_at_diff: string | null;
};

export type TwoFactorSetupData = {
    svg: string;
    url: string;
};

export type TwoFactorSecretKey = {
    secretKey: string;
};
