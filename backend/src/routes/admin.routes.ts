import { Router } from "express";
import { getAdminOverviewHandler, listAdminEventsHandler } from "../controllers/admin.controller";
import { authenticate, authorize } from "../middleware/auth.middleware";

export const adminRouter = Router();
adminRouter.use(authenticate, authorize("ADMIN"));
adminRouter.get("/overview", getAdminOverviewHandler);
adminRouter.get("/events", listAdminEventsHandler);
