import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import {
  getPublicAvailability,
  createPublicBooking,
  listBookings,
  approveBooking,
  rejectBooking,
  cancelBooking,
  rescheduleBooking,
  getBookingSettings,
  updateBookingSettings,
} from "../controllers/booking.controller";

export const bookingRoutes = Router();

// Public routes (no auth required)
bookingRoutes.get("/:tutorSlug/public", getPublicAvailability);
bookingRoutes.post("/:tutorSlug/public", createPublicBooking);

// Protected routes
bookingRoutes.get("/", requireAuth(), listBookings);
bookingRoutes.put("/:id/approve", requireAuth(), approveBooking);
bookingRoutes.put("/:id/reject", requireAuth(), rejectBooking);
bookingRoutes.put("/:id/cancel", requireAuth(), cancelBooking);
bookingRoutes.put("/:id/reschedule", requireAuth(), rescheduleBooking);
bookingRoutes.get("/settings", requireAuth(), getBookingSettings);
bookingRoutes.put("/settings", requireAuth(), updateBookingSettings);
