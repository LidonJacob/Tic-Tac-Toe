import mongoose from "mongoose";

const friendshipSchema = new mongoose.Schema(
  {
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted"],
      default: "pending",
    },
    pairKey: {
      type: String,
      required: true,
    },
  },
  { timestamps: true },
);

friendshipSchema.index({ pairKey: 1 }, { unique: true });

friendshipSchema.pre("validate", function () {
  if (!this.requester || !this.recipient) return;

  const userIds = [
    this.requester.toString(),
    this.recipient.toString(),
  ].sort();

  if (userIds[0] === userIds[1]) {
    throw new Error("Users cannot send friend requests to themselves");
  }

  this.pairKey = userIds.join(":");
});

const Friendship = mongoose.model("Friendship", friendshipSchema);

export default Friendship;
