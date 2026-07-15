import cors from "cors";
import express from "express";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";
import bookingRoutes from "./routes/booking.routes";
import slotRoutes from "./routes/slot.routes";

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL ?? "http://localhost:3000",
  }),
);
app.use(express.json());

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/slots", slotRoutes);
app.use("/bookings", bookingRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
