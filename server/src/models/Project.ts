import mongoose from 'mongoose';

const ProjectSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    title: { type: String, default: '' },
    genre: { type: String, default: '' },
    cast: { type: [{ id: String, name: String }], default: [] },
    themesRecent: { type: [String], default: [] },
    sceneOrder: { type: [mongoose.Schema.Types.ObjectId], default: [] },
    slug: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Project = mongoose.model('Project', ProjectSchema);
