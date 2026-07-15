import { RequestHandler } from "express";
import { SlotModel } from "../models/Slot";

export const getSlots: RequestHandler = async (_req, res, next) => {
  try {
    const slots = await SlotModel.find().sort({ startTime: 1 }).lean();

    res.status(200).json({
      slots: slots.map((slot) => ({
        id: slot._id.toString(),
        title: slot.title,
        startTime: slot.startTime,
        capacity: slot.capacity,
        bookedCount: slot.bookedCount,
        remainingCapacity: Math.max(slot.capacity - slot.bookedCount, 0),
        isFull: slot.bookedCount >= slot.capacity,
      })),
    });
  } catch (error: unknown) {
    next(error);
  }
};
