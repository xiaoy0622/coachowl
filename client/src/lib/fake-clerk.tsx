/**
 * Fake Clerk implementation for local development.
 *
 * When VITE_CLERK_PUBLISHABLE_KEY is not set, these components replace real
 * Clerk ones so the app runs without any external auth service.
 *
 * The dev user is always "signed in" as Dev Tutor.
 */
import type { ReactNode } from "react";
import { User } from "lucide-react";

// ─── Fake user data (matches server/src/lib/dev-auth.ts) ───

const DEV_USER = {
  id: "dev_user_001",
  firstName: "Dev",
  lastName: "Tutor",
  fullName: "Dev Tutor",
  primaryEmailAddress: { emailAddress: "dev@coachowl.local" },
  imageUrl: null as string | null,
};

// ─── Provider ───

export function ClerkProvider({
  children,
}: {
  children: ReactNode;
  publishableKey?: string;
  afterSignOutUrl?: string;
}) {
  return <>{children}</>;
}

// ─── Guard components ───

export function SignedIn({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export function SignedOut({ children: _children }: { children: ReactNode }) {
  // In dev mode, user is always signed in — never render SignedOut content
  return null;
}

export function RedirectToSignIn() {
  // In dev mode, just redirect to dashboard
  window.location.href = "/dashboard";
  return null;
}

// ─── Auth page stubs ───

export function SignIn(_props: { routing?: string; path?: string }) {
  return (
    <div className="rounded-lg border bg-card p-8 text-center shadow-sm">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
        <User className="h-6 w-6 text-primary" />
      </div>
      <h2 className="text-lg font-semibold">Dev Mode</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Clerk is not configured. You are auto-signed in as Dev Tutor.
      </p>
      <a
        href="/dashboard"
        className="mt-4 inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground"
      >
        Go to Dashboard
      </a>
    </div>
  );
}

export function SignUp(_props: { routing?: string; path?: string }) {
  return <SignIn />;
}

// ─── Hooks ───

export function useUser() {
  return {
    isLoaded: true,
    isSignedIn: true,
    user: DEV_USER,
  };
}

export function useAuth() {
  return {
    isLoaded: true,
    isSignedIn: true,
    userId: DEV_USER.id,
    getToken: async () => "dev-token",
  };
}

// ─── UserButton (avatar in sidebar) ───

export function UserButton() {
  return (
    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
      DT
    </div>
  );
}
