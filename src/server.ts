import "dotenv/config";
import app from "./app";
import { connectDatabase } from "./config/database";

const port = Number(process.env.PORT) || 5000;
const host = "0.0.0.0";

async function startServer(): Promise<void> {
  try {
    await connectDatabase();

    app.listen(port, host, () => {
      console.log(`Server listening on ${host}:${port}`);
    });
  } catch (error: unknown) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
}

void startServer();
