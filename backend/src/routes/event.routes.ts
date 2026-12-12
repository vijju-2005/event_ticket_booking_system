import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth.middleware";
import { createEventHandler, deleteEventHandler, getEventHandler, listEventsHandler, updateEventHandler } from "../controllers/event.controller";

export const eventRouter = Router();
eventRouter.get("/", listEventsHandler);
eventRouter.get("/:id", getEventHandler);
eventRouter.post("/", authenticate, authorize("ADMIN"), createEventHandler);
eventRouter.put("/:id", authenticate, authorize("ADMIN"), updateEventHandler);
eventRouter.delete("/:id", authenticate, authorize("ADMIN"), deleteEventHandler);
