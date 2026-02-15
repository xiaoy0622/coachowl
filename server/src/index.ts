import express from "express";
import cors from "cors";
import { clerkMiddleware, loadUser } from "./middleware/auth";
import { errorHandler } from "./middleware/error-handler";
import { seedDevUser } from "./lib/dev-auth";
import { userRoutes } from "./routes/users";
import { webhookRoutes } from "./routes/webhooks";
import { studentRoutes } from "./routes/students";
import { courseRoutes } from "./routes/courses";
import { availabilityRoutes } from "./routes/availability";
import { lessonRoutes } from "./routes/lessons";
import { bookingRoutes } from "./routes/bookings";
import { packageRoutes } from "./routes/packages";
import { paymentRoutes } from "./routes/payments";

const app = express();
const PORT = process.env.PORT || 3001;

const isDevMode = !process.env.CLERK_SECRET_KEY || process.env.CLERK_SECRET_KEY.startsWith("sk_test_...");

// Webhook routes must come before JSON parser (raw body needed)
app.use("/api/webhooks", webhookRoutes);

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());
app.use(clerkMiddleware());
app.use(loadUser);

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", devMode: isDevMode, timestamp: new Date().toISOString() });
});

// Routes
app.use("/api/users", userRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/availability", availabilityRoutes);
app.use("/api/lessons", lessonRoutes);
app.use("/api/booking", bookingRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/packages", packageRoutes);
app.use("/api/payments", paymentRoutes);

// Error handler (must be last)
app.use(errorHandler);

async function start() {
  // Seed dev user if in dev mode
  if (isDevMode) {
    await seedDevUser();
  }

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    if (isDevMode) {
      console.log(`Dev mode active — all requests authenticated as dev user`);
    }
  });
}

start().catch(console.error);

export default app;
