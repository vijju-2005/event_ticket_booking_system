import mongoose from "mongoose";

export async function connectDatabase(uri: string): Promise<void> {
  const dbName = process.env.MONGODB_DB_NAME || "event_ticket_booking";
  await mongoose.connect(uri, { dbName });
  console.log(`Connected to MongoDB database "${mongoose.connection.name}"`);
}
