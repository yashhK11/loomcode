import mongoose from "mongoose";

const snapshotSchema = new mongoose.Schema(
  {
    roomId: { type: String, required: true },
    fileName: { type: String, required: true },
    content: { type: String, default: "" },
    author: { type: String, default: "Guest" },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

snapshotSchema.index({ roomId: 1, fileName: 1, createdAt: 1 });

export default mongoose.model("Snapshot", snapshotSchema);
