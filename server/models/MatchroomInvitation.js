import mongoose from "mongoose";

const matchroomInvitationSchema = new mongoose.Schema(
  {
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Matchroom",
      required: true,
    },
    inviter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    invitee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "declined", "revoked"],
      default: "pending",
    },
  },
  { timestamps: true },
);

matchroomInvitationSchema.index(
  { room: 1, invitee: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "pending" },
  },
);

matchroomInvitationSchema.index({
  invitee: 1,
  status: 1,
  createdAt: -1,
});

matchroomInvitationSchema.index({
  inviter: 1,
  status: 1,
  createdAt: -1,
});

const MatchroomInvitation = mongoose.model(
  "MatchroomInvitation",
  matchroomInvitationSchema,
);

export default MatchroomInvitation;
