import mongoose from 'mongoose';

const SceneSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    title: { type: String, default: '' },
    text: { type: String, default: '' },
    tags: {
      characters: { type: [String], default: [] },
      locations: { type: [String], default: [] },
      tones: { type: [String], default: [] },
    },
    isPublic: { type: Boolean, default: false },
    slug: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Scene = mongoose.model('Scene', SceneSchema);
