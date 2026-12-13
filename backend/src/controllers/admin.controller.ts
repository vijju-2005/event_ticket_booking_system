import { Request, Response } from "express";
import { getAdminOverview, listAdminEvents } from "../services/admin.service";

export async function getAdminOverviewHandler(_req: Request, res: Response) {
  const data = await getAdminOverview();
  res.status(200).json({ success: true, message: "Admin overview retrieved successfully", data });
}

export async function listAdminEventsHandler(req: Request, res: Response) {
  const data = await listAdminEvents(req.query as Record<string, unknown>);
  res.status(200).json({ success: true, message: "Admin events retrieved successfully", data });
}
