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
    return next(new AppError("Matchroom not found.", 404));
  }

  if (matchroom.host.toString() !== req.user._id.toString()) {
    return next(new AppError("Only the room host can send invitations.", 403));
  }

  if (!["waiting", "ready"].includes(matchroom.status)) {
    return next(
      new AppError("This room is no longer accepting invitations.", 400),
    );
  }

  if (inviteeId.toString() === req.user._id.toString()) {
    return next(new AppError("You cannot invite yourself.", 400));
  }

  const isFriend = await Friendship.exists({
    status: "accepted",
    $or: [
      { requester: req.user._id, recipient: inviteeId },
      { requester: inviteeId, recipient: req.user._id },
    ],
  });

  if (!isFriend) {
    return next(new AppError("You can only invite accepted friends.", 403));
  }

  const isAlreadyMember = matchroom.members.some(
    (member) => member.user.toString() === inviteeId.toString(),
  );

  if (isAlreadyMember) {
    return next(new AppError("This user is already in the matchroom.", 409));
  }

  if (matchroom.members.length >= matchroom.maxParticipants) {
    return next(
      new AppError("This matchroom has reached its participant limit", 409),
    );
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
  const invitations = await MatchroomInvitation.find({
    invitee: req.user._id,
    status: "pending",
  })
    .populate("room", "roomCode gameType visibility status")
    .populate("inviter", "username avatar")
    .sort({ createdAt: -1 });

  return res.status(200).json({
    invitations,
  });
};

export const getSentMatchroomInvitations = async (req, res, next) => {
  const invitations = await MatchroomInvitation.find({
    inviter: req.user._id,
  })
    .populate("room", "roomCode gameType visibility status")
    .populate("invitee", "username avatar")
    .sort({ createdAt: -1 });

  return res.status(200).json({
    invitations,
  });
};

export const respondToMatchroomInvitation = async (req, res, next) => {
  const { invitationId } = req.params;
  const { action, role } = req.body;

  if (!mongoose.isValidObjectId(invitationId)) {
    return next(new AppError("Invalid invitation ID.", 400));
  }

  if (!["accept", "decline"].includes(action)) {
    return next(new AppError("Invalid invitation action.", 400));
  }

  const session = await mongoose.startSession();

  try {
    const invitation = await MatchroomInvitation.findOne({
      _id: invitationId,
      invitee: req.user._id,
    });

    if (!invitation) {
      return next(new AppError("Matchroom invitation not found.", 404));
    }

    if (invitation.status !== "pending") {
      return next(
        new AppError("This invitation has already been responded to.", 409),
      );
    }

    const matchroom = await Matchroom.findById(invitation.room);

    if (!matchroom) {
      invitation.status = "revoked";
      await invitation.save();

      return next(new AppError("This matchroom no longer exists.", 404));
    }

    if (action === "decline") {
      invitation.status = "declined";
      await invitation.save();

      return res.status(200).json({
        message: "Matchroom invitation declined successfully.",
        invitation,
      });
    }

    if (!["waiting", "ready"].includes(matchroom.status)) {
      invitation.status = "revoked";
      await invitation.save();

      return next(
        new AppError(
          "This matchroom is no longer accepting participants.",
          400,
        ),
      );
    }

    if (action === "accept" && !["player", "spectator"].includes(role)) {
      return next(new AppError("Invalid matchroom role.", 400));
    }

    const isAlreadyMember = matchroom.members.some(
      (member) => member.user.toString() === req.user._id.toString(),
    );

    if (isAlreadyMember) {
      invitation.status = "accepted";
      await invitation.save();

      return res.status(200).json({
        message: "You are already a member of this matchroom.",
        matchroom,
      });
    }

    if (role === "spectator" && !matchroom.allowSpectators) {
      return next(
        new AppError("This matchroom does not allow spectators.", 403),
      );
    }

    if (matchroom.members.length >= matchroom.maxParticipants) {
      return next(
        new AppError("This matchroom has reached its participant limit.", 409),
      );
    }

    let memberRole = role;

    const playerCount = matchroom.members.filter(
      (member) => member.role === "player",
    ).length;

    if (role === "player" && playerCount >= 2) {
      if (!matchroom.allowSpectators) {
        return next(
          new AppError("Both player slots are already occupied.", 409),
        );
      }

      memberRole = "spectator";
    }
    matchroom.members.push({
      user: req.user._id,
      role: memberRole,
      isReady: false,
    });

    matchroom.members.forEach((member) => {
      if (member.role === "player") {
        member.isReady = false;
      }
    });

    matchroom.status = "waiting";
    await matchroom.save();

    invitation.status = "accepted";
    await invitation.save();

    return res.status(200).json({
      message: `Matchroom invitation accepted successfully as ${memberRole}.`,
      matchroom,
    });
  } finally {
    await session.endSession();
  }
};
