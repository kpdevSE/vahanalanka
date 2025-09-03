import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, required: true, trim: true },
    timestamp: { type: Date, default: Date.now },
  }
);

const chatSchema = new mongoose.Schema(
  {
    participants: [
      { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
    ],
    vehiclePost: { type: mongoose.Schema.Types.ObjectId, ref: "Vehicle", required: true },
    messages: [messageSchema],
    lastMessage: { type: Date, default: Date.now },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Ensure participants are unique and sorted
chatSchema.pre("save", function(next) {
  this.participants = [...new Set(this.participants)].sort();
  next();
});

// Index for efficient queries
chatSchema.index({ participants: 1, vehiclePost: 1 });
chatSchema.index({ lastMessage: -1 });

export default mongoose.model("Chat", chatSchema);
