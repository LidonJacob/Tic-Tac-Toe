import mongoose from "mongoose";
import Matchroom from "../models/Matchroom.js";
import MatchroomInvitation from "../models/MatchroomInvitation.js";
import Friendship from "../models/Friendship.js";
import AppError from "../error/AppError.js";

export const sendMatchroomInvitation = async (req, res, next) => {
  const { roomId } = req.params;
  const { inviteeId } = req.body;

  if (
    !mongoose.isValidObjectId(roomId) ||
    !mongoose.isValidObjectId(inviteeId)
  ) {
    return next(new AppError("Invalid room or user ID.", 400));
  }

  const matchroom = await Matchroom.findById(roomId);

  if (!matchroom) {
    return next(new AppError("Matchroom not found", 404));
  }

  if (matchroom.host.toString() !== req.user._id.toString()) {
    return next(new AppError("Only the room host can send Invitations.", 403));
  }

  if (!["waiting", "ready"].includes(matchroom.status)) {
    return next(
      new AppError("This room is no longer accepting invitations.", 400),
    );
  }

  if (inviteeId.toString() === req.user._id.toString()) {
    return next(new AppError("You cannot invite yourself", 400));
  }

  const isFriend = await Friendship.exists({
    status: "accepted",
    $or: [
      { requester: req.user._id, recipient: inviteeId },
      { requester: inviteeId, recipient: req.user._id },
    ],
  });

  if (!isFriend) {
    return next(new AppError("You can only invite accepeted friends.", 403));
  }

  const isAlreadyMember = matchroom.members.some(
    (member) => member.user.toString() === inviteeId.toString(),
  );

  if (isAlreadyMember) {
    return next(new AppError("This user is already in the matchroom"));
  }

  const existingInvitation = await MatchroomInvitation.findOne({
    room: roomId,
    invitee: inviteeId,
    status: "pending",
  });

  if (existingInvitation) {
    return next(new AppError("An invitation is already pending.", 409));
  }

  const invitation = await MatchroomInvitation.create({
    room: roomId,
    inviter: req.user._id,
    invitee: inviteeId,
  });

  return res.status(201).json({
    message: "Matchroom invitation sent successfully.",
    invitation,
  });
};

export const getMyMatchroomInvitations = async (req, res, next) => {
    
}
