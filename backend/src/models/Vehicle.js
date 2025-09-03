import mongoose from "mongoose";

const vehicleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    price: { type: Number, required: true, min: 0 },
    make: { type: String, trim: true },
    model: { type: String, trim: true },
    year: { type: Number },
    images: { type: [String], default: [] },
    location: { type: String, trim: true },
    fuel: { type: String, trim: true },
    contact: { type: String, trim: true },
    mileageKm: { type: Number, min: 0 },
    gear: { type: String, trim: true },
    engineCc: { type: Number, min: 0 },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    status: { type: String, enum: ["active", "sold"], default: "active" },
  },
  { timestamps: true }
);

export default mongoose.model("Vehicle", vehicleSchema);
