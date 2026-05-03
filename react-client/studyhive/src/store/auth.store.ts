import { create } from "zustand"
import { persist } from "zustand/middleware"

export type User = {
    id: string;
    username: string;
    email: string;
}

export type PendingVerification = {
    userId: string;
    isEmailVerified?: boolean;
}

interface AuthState {
    user: User | null,
    pendingVerification: PendingVerification | null,
    setUser: (user: User) => void;
    setPendingVerification: (pendingVerification: PendingVerification | null) => void;
    logout: () => void;
}

export const userAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            pendingVerification: null,
            setUser: (user) => set({user}),
            setPendingVerification: (pendingVerification) => set({pendingVerification}),
            logout: () => set({user: null, pendingVerification: null}),
        }),
        {
            name: "auth-storage",
        }
    )
)