import { Router } from "express";
import { bookSlot } from "../controllers/booking.controller";
import { getSlots } from "../controllers/slot.controller";

const router = Router();

router.get("/", getSlots);
router.post("/:id/book", bookSlot);

export default router;
