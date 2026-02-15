import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import {
  ClerkProvider,
  SignIn,
  SignUp,
  SignedIn,
  SignedOut,
  RedirectToSignIn,
  IS_DEV_AUTH,
} from "@/lib/clerk";
import DashboardLayout from "@/layouts/DashboardLayout";
import Dashboard from "@/pages/Dashboard";
import Onboarding from "@/pages/Onboarding";
import Students from "@/pages/Students";
import StudentDetail from "@/pages/StudentDetail";
import Courses from "@/pages/Courses";
import Availability from "@/pages/Availability";
import CalendarPage from "@/pages/CalendarPage";
import Bookings from "@/pages/Bookings";
import Attendance from "@/pages/Attendance";
import Packages from "@/pages/Packages";
import Payments from "@/pages/Payments";
import Settings from "@/pages/Settings";
import PublicBooking from "@/pages/PublicBooking";

const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY || "fake";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SignedIn>{children}</SignedIn>
      <SignedOut>
        <RedirectToSignIn />
      </SignedOut>
    </>
  );
}

function ClerkProviderWithRoutes() {
  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      afterSignOutUrl="/"
    >
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/sign-in/*"
          element={
            <div className="flex min-h-screen items-center justify-center">
              <SignIn routing="path" path="/sign-in" />
            </div>
          }
        />
        <Route
          path="/sign-up/*"
          element={
            <div className="flex min-h-screen items-center justify-center">
              <SignUp routing="path" path="/sign-up" />
            </div>
          }
        />
        <Route path="/book/:tutorSlug" element={<PublicBooking />} />

        {/* Onboarding */}
        <Route
          path="/onboarding"
          element={
            <ProtectedRoute>
              <Onboarding />
            </ProtectedRoute>
          }
        />

        {/* Dashboard routes */}
        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/students" element={<Students />} />
          <Route path="/students/:id" element={<StudentDetail />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/availability" element={<Availability />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/bookings" element={<Bookings />} />
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/packages" element={<Packages />} />
          <Route path="/payments" element={<Payments />} />
          <Route path="/settings" element={<Settings />} />
        </Route>

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ClerkProvider>
  );
}

function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      {IS_DEV_AUTH && (
        <div className="bg-amber-100 text-amber-900 px-4 py-1.5 text-center text-xs font-medium">
          Dev Mode — Clerk auth bypassed, signed in as Dev Tutor
        </div>
      )}
      <header className="flex h-14 items-center border-b px-6">
        <span className="text-lg font-bold">CoachOwl</span>
        <nav className="ml-auto flex gap-4">
          <SignedOut>
            <a href="/sign-in" className="text-sm text-muted-foreground hover:text-foreground">
              Sign In
            </a>
            <a href="/sign-up" className="text-sm text-muted-foreground hover:text-foreground">
              Sign Up
            </a>
          </SignedOut>
          <SignedIn>
            <a href="/dashboard" className="text-sm text-muted-foreground hover:text-foreground">
              Dashboard
            </a>
          </SignedIn>
        </nav>
      </header>
      <main className="flex flex-1 items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
            CoachOwl
          </h1>
          <p className="text-lg text-muted-foreground max-w-md mx-auto">
            The all-in-one platform for private tutors. Manage students,
            schedule lessons, track attendance, and grow your business.
          </p>
          <div className="flex gap-3 justify-center">
            <SignedOut>
              <a
                href="/sign-up"
                className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90"
              >
                Get Started
              </a>
            </SignedOut>
            <SignedIn>
              <a
                href="/dashboard"
                className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90"
              >
                Go to Dashboard
              </a>
            </SignedIn>
          </div>
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ClerkProviderWithRoutes />
    </BrowserRouter>
  );
}

export default App;
