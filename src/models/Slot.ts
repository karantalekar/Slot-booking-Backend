import { HydratedDocument, InferSchemaType, Schema, model } from "mongoose";

const embeddedBookingSchema = new Schema(
  {
    userId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    createdAt: {
      type: Date,
      required: true,
    },
  },
  { _id: true },
);

const slotSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    startTime: {
      type: Date,
      required: true,
    },
    capacity: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isInteger,
    },
    bookedCount: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      validate: Number.isInteger,
    },
    bookings: {
      type: [embeddedBookingSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

slotSchema.index({ startTime: 1 });

export type Slot = InferSchemaType<typeof slotSchema>;
export type SlotDocument = HydratedDocument<Slot>;

export const SlotModel = model<Slot>("Slot", slotSchema);
