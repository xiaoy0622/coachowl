/**
 * Clerk shim — single import point for all Clerk functionality.
 *
 * Import from "@/lib/clerk" instead of "@clerk/clerk-react" everywhere.
 *
 * CURRENT: Fake dev auth (no Clerk keys needed, always signed in).
 * TO SWITCH TO REAL CLERK: Replace the re-exports below with:
 *   export { ClerkProvider, SignIn, SignUp, SignedIn, SignedOut,
 *            RedirectToSignIn, useUser, useAuth, UserButton } from "@clerk/clerk-react";
 *   export const IS_DEV_AUTH = false;
 */

export {
  ClerkProvider,
  SignIn,
  SignUp,
  SignedIn,
  SignedOut,
  RedirectToSignIn,
  useUser,
  useAuth,
  UserButton,
} from "./fake-clerk";

export const IS_DEV_AUTH = true;
