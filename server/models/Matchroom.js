import mongoose from "mongoose";

const matchroomSchema = new mongoose.Schema(
  {
    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    gameType: {
      type: String,
      enum: ["tic-tac-toe", "ultimate-tic-tac-toe"],
      required: true,
    },
    visibility: {
      type: String,
      enum: ["private", "friends", "public"],
      default: "private",
    },
    roomCode: {
      type: String,
      unique: true,
      required: true,
    },
    maxParticipants: {
      type: Number,
      min: 2,
      max: 4,
      default: 4,
      required: true,
    },
    members: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        role: {
          type: String,
          enum: ["player", "spectator"],
          default: "player",
        },
        isReady: {
          type: Boolean,
          default: false,
        },
        joinedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    status: {
      type: String,
      enum: ["waiting", "ready", "in-progress", "completed", "cancelled"],
      default: "waiting",
    },
    allowSpectators: {
      type: Boolean,
      default: true,
    },
    startedAt: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

matchroomSchema.index({
  visibility: 1,
  status: 1,
  createdAt: -1,
});

matchroomSchema.index({ host: 1, createdAt: -1 });

matchroomSchema.index({ "members.user": 1, status: 1 });

const Matchroom = mongoose.model("Matchroom", matchroomSchema);

export default Matchroom;
