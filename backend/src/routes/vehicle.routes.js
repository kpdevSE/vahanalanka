import { Router } from "express";
import {
  listVehicles,
  getVehicle,
  createVehicle,
  updateVehicle,
  deleteVehicle,
} from "../controllers/vehicle.controller.js";
import { requireAuth } from "../middlewares/auth.js";

const router = Router();

router.get("/", listVehicles);
router.get("/:id", getVehicle);
router.post("/", requireAuth, createVehicle);
router.put("/:id", requireAuth, updateVehicle);
router.delete("/:id", requireAuth, deleteVehicle);

export default router;
