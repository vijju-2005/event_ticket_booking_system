import { Request, Response } from "express";
import { createEvent, deleteEvent, getEvent, listEvents, updateEvent } from "../services/event.service";
import { eventSchema } from "../validators/event.validator";

function getParam(req: Request, name: string): string {
  const value = req.params[name];
  return Array.isArray(value) ? value[0] : value;
}

export async function createEventHandler(req: Request, res: Response) {
  const input = eventSchema.parse(req.body);
  const data = await createEvent(input);
  res.status(201).json({ success: true, message: "Event created successfully", data });
}

export async function listEventsHandler(req: Request, res: Response) {
  const data = await listEvents(req.query as Record<string, unknown>);
  res.status(200).json({ success: true, message: "Events retrieved successfully", data });
}

export async function getEventHandler(req: Request, res: Response) {
  const data = await getEvent(getParam(req, "id"));
  res.status(200).json({ success: true, message: "Event retrieved successfully", data });
}

export async function updateEventHandler(req: Request, res: Response) {
  const input = eventSchema.partial().parse(req.body);
  const data = await updateEvent(getParam(req, "id"), input);
  res.status(200).json({ success: true, message: "Event updated successfully", data });
}

export async function deleteEventHandler(req: Request, res: Response) {
  await deleteEvent(getParam(req, "id"));
  res.status(200).json({ success: true, message: "Event deleted successfully", data: {} });
}
