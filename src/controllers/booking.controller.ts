import { RequestHandler } from "express";
import { Types } from "mongoose";
import { SlotModel } from "../models/Slot";

interface BookSlotParams {
  id: string;
}

interface BookSlotBody {
  userId?: unknown;
}

interface UserBookingsQuery {
  userId?: string;
}

function parseUserId(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function toSlotResponse(slot: {
  _id: Types.ObjectId;
  title: string;
  startTime: Date;
  capacity: number;
  bookedCount: number;
}) {
  return {
    id: slot._id.toString(),
    title: slot.title,
    startTime: slot.startTime,
    capacity: slot.capacity,
    bookedCount: slot.bookedCount,
    remainingCapacity: Math.max(slot.capacity - slot.bookedCount, 0),
    isFull: slot.bookedCount >= slot.capacity,
  };
}

export const bookSlot: RequestHandler<
  BookSlotParams,
  unknown,
  BookSlotBody
> = async (req, res, next) => {
  const slotId = req.params.id;
  const userId = parseUserId(req.body.userId);

  if (!Types.ObjectId.isValid(slotId)) {
    res.status(400).json({ message: "Invalid slot ID" });
    return;
  }

  if (!userId || userId.length > 100) {
    res.status(400).json({
      message: "userId must be a non-empty string of at most 100 characters",
    });
    return;
  }

  try {
    const bookingId = new Types.ObjectId();
    const createdAt = new Date();

    // Capacity, duplicate-user protection, the counter, and the booking record
    // are all handled by this one atomic update on a single MongoDB document.
    const updatedSlot = await SlotModel.findOneAndUpdate(
      {
        _id: slotId,
        "bookings.userId": { $ne: userId },
        $expr: { $lt: ["$bookedCount", "$capacity"] },
      },
      {
        $inc: { bookedCount: 1 },
        $push: { bookings: { _id: bookingId, userId, createdAt } },
      },
      { new: true, runValidators: true },
    );

    if (!updatedSlot) {
      const slot = await SlotModel.findById(slotId)
        .select("capacity bookedCount bookings.userId")
        .lean();

      if (!slot) {
        res.status(404).json({ message: "Slot not found" });
        return;
      }

      const alreadyBooked = slot.bookings.some(
        (booking) => booking.userId === userId,
      );
      res.status(409).json({
        message: alreadyBooked
          ? "You have already booked this slot"
          : "This slot is full",
      });
      return;
    }

    res.status(201).json({
      message: "Slot booked successfully",
      booking: {
        id: bookingId.toString(),
        userId,
        slot: toSlotResponse(updatedSlot),
        createdAt,
      },
    });
  } catch (error: unknown) {
    next(error);
  }
};

export const getUserBookings: RequestHandler<
  Record<string, never>,
  unknown,
  unknown,
  UserBookingsQuery
> = async (req, res, next) => {
  const userId = parseUserId(req.query.userId);

  if (!userId || userId.length > 100) {
    res.status(400).json({
      message: "userId must be a non-empty string of at most 100 characters",
    });
    return;
  }

  try {
    const slots = await SlotModel.find({ "bookings.userId": userId }).lean();
    const bookings = slots
      .flatMap((slot) =>
        slot.bookings
          .filter((booking) => booking.userId === userId)
          .map((booking) => ({
            id: booking._id.toString(),
            userId,
            slot: toSlotResponse(slot),
            createdAt: booking.createdAt,
          })),
      )
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    res.status(200).json({ bookings });
  } catch (error: unknown) {
    next(error);
  }
};
