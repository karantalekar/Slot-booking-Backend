import { SlotModel } from "../models/Slot";

const hour = 60 * 60 * 1000;
const day = 24 * hour;

export async function ensureDefaultSlots(): Promise<void> {
  const existingSlotCount = await SlotModel.countDocuments();

  if (existingSlotCount > 0) {
    return;
  }

  const now = Date.now();

  await SlotModel.insertMany([
    {
      title: "Morning Session",
      startTime: new Date(now + day),
      capacity: 10,
    },
    {
      title: "Product Design Workshop",
      startTime: new Date(now + day + 6 * hour),
      capacity: 8,
    },
    {
      title: "Frontend Masterclass",
      startTime: new Date(now + 2 * day),
      capacity: 12,
    },
    {
      title: "Backend API Lab",
      startTime: new Date(now + 2 * day + 6 * hour),
      capacity: 10,
    },
    {
      title: "Database Clinic",
      startTime: new Date(now + 3 * day),
      capacity: 6,
    },
  ]);

  console.log("Default slots created");
}
