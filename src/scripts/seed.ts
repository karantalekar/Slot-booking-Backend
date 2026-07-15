import "dotenv/config";
import mongoose from "mongoose";
import { connectDatabase } from "../config/database";
import { SlotModel } from "../models/Slot";

async function seed(): Promise<void> {
  try {
    await connectDatabase();

    await SlotModel.deleteMany({});

    const now = Date.now();
    const slots = await SlotModel.insertMany([
      {
        title: "Morning Session",
        startTime: new Date(now + 24 * 60 * 60 * 1000),
        capacity: 2,
        bookedCount: 0,
      },
      {
        title: "Product Design Workshop",
        startTime: new Date(now + 30 * 60 * 60 * 1000),
        capacity: 4,
        bookedCount: 0,
      },
      {
        title: "Frontend Masterclass",
        startTime: new Date(now + 2 * 24 * 60 * 60 * 1000),
        capacity: 6,
        bookedCount: 0,
      },
      {
        title: "Backend API Lab",
        startTime: new Date(now + 2 * 24 * 60 * 60 * 1000 + 6 * 60 * 60 * 1000),
        capacity: 5,
        bookedCount: 0,
      },
      {
        title: "Database Clinic",
        startTime: new Date(now + 3 * 24 * 60 * 60 * 1000),
        capacity: 3,
        bookedCount: 0,
      },
    ]);

    console.log("Seed completed");
    console.table(
      slots.map((slot) => ({
        id: slot._id.toString(),
        title: slot.title,
        capacity: slot.capacity,
      })),
    );
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((error: unknown) => {
  console.error("Seed failed:", error);
  process.exitCode = 1;
});
