import "dotenv/config";
import { app } from "./app";
import { connectDatabase } from "./config/database";

const port = Number(process.env.PORT) || 5000;

async function start() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is required");
  await connectDatabase(process.env.MONGODB_URI);
  app.listen(port, () => console.log(`Server listening on port ${port}`));
}

start().catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});
