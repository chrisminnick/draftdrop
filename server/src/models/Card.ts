import mongoose from "mongoose";

const CardSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    projectId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    type: { type: String, required: true },
    content: { type: String, required: true },
    contentMeta: { type: Object, default: {} },
    source: { gameType: String, sessionId: String },
    tags: { type: Object, default: {} },
    status: { type: String, default: "inbox" },
    usedIn: { type: [Object], default: [] }
  },
  { timestamps: true }
);

export const Card = mongoose.model("Card", CardSchema);
