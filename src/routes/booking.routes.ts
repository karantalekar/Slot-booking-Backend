import { Router } from "express";
import { getUserBookings } from "../controllers/booking.controller";

const router = Router();

router.get("/", getUserBookings);

export default router;
