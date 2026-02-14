import { Router } from "express";
import express from "express";
import { handleClerkWebhook } from "../controllers/webhook.controller";

export const webhookRoutes = Router();

// Clerk needs raw body for signature verification
webhookRoutes.post(
  "/clerk",
  express.raw({ type: "application/json" }),
  handleClerkWebhook
);
