import mongoose from "mongoose";
import { SlotModel } from "../models/Slot";
import { ensureDefaultSlots } from "./defaultSlots";

export async function connectDatabase(): Promise<void> {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error("MONGODB_URI is not configured");
  }

  await mongoose.connect(mongoUri);
  await SlotModel.init();
  await ensureDefaultSlots();
  console.log("MongoDB connected");
}
