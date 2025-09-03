import Vehicle from "../models/Vehicle.js";

export async function listVehicles(req, res) {
  const { q } = req.query;
  const filter = q
    ? {
        $or: [
          { title: { $regex: q, $options: "i" } },
          { description: { $regex: q, $options: "i" } },
          { make: { $regex: q, $options: "i" } },
          { model: { $regex: q, $options: "i" } },
          { location: { $regex: q, $options: "i" } },
        ],
      }
    : {};

  const vehicles = await Vehicle.find(filter)
    .sort({ createdAt: -1 })
    .limit(100);
  res.json(vehicles);
}

export async function getVehicle(req, res) {
  const { id } = req.params;
  const vehicle = await Vehicle.findById(id);
  if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });
  res.json(vehicle);
}

export async function createVehicle(req, res) {
  try {
    const payload = { ...req.body, postedBy: req.user?.id };
    const vehicle = await Vehicle.create(payload);

    // Emit WebSocket event for real-time updates
    if (req.app.get("io")) {
      const io = req.app.get("io");
      io.emit("vehicle_posted", {
        vehicle,
        message: "New vehicle posted",
        timestamp: new Date(),
      });
    }

    res.status(201).json(vehicle);
  } catch (error) {
    console.error("Error creating vehicle:", error);
    res.status(500).json({ message: "Failed to create vehicle" });
  }
}

export async function updateVehicle(req, res) {
  try {
    const { id } = req.params;
    const payload = req.body;
    const vehicle = await Vehicle.findOneAndUpdate(
      { _id: id, postedBy: req.user?.id },
      payload,
      { new: true }
    );

    if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });

    // Emit WebSocket event for real-time updates
    if (req.app.get("io")) {
      const io = req.app.get("io");
      io.emit("vehicle_updated", {
        vehicle,
        message: "Vehicle updated",
        timestamp: new Date(),
      });
    }

    res.json(vehicle);
  } catch (error) {
    console.error("Error updating vehicle:", error);
    res.status(500).json({ message: "Failed to update vehicle" });
  }
}

export async function deleteVehicle(req, res) {
  try {
    const { id } = req.params;
    const vehicle = await Vehicle.findOneAndDelete({
      _id: id,
      postedBy: req.user?.id,
    });

    if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });

    // Emit WebSocket event for real-time updates
    if (req.app.get("io")) {
      const io = req.app.get("io");
      io.emit("vehicle_deleted", {
        vehicleId: id,
        message: "Vehicle deleted",
        timestamp: new Date(),
      });
    }

    res.json({ message: "Deleted" });
  } catch (error) {
    console.error("Error deleting vehicle:", error);
    res.status(500).json({ message: "Failed to delete vehicle" });
  }
}
