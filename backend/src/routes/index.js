import { Router } from "express";
import vehicleRoutes from "./vehicle.routes.js";
import authRoutes from "./auth.routes.js";
import chatRoutes from "./chat.routes.js";

const router = Router();

router.use("/vehicles", vehicleRoutes);
router.use("/auth", authRoutes);
router.use("/chat", chatRoutes);

export default router;
