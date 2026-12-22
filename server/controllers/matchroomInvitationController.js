import mongoose from "mongoose";
import Matchroom from "../models/Matchroom.js";
import MatchroomInvitation from "../models/MatchroomInvitation.js";
import Friendship from "../models/Friendship.js";
import AppError from "../error/AppError.js";

export const sendMatchroomInvitation = async (req, res, next) => {
  const { roomCode } = req.params;
  const { inviteeId } = req.body;

  if (!mongoose.isValidObjectId(inviteeId)) {
    return next(new AppError("Invalid user ID.", 400));
  }

  const matchroom = await Matchroom.findOne({ roomCode });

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
      new AppError("This matchroom has reached its participant limit.", 409),
    );
  }

  const existingInvitation = await MatchroomInvitation.findOne({
    room: matchroom._id,
    invitee: inviteeId,
    status: "pending",
  });

  if (existingInvitation) {
    return next(new AppError("An invitation is already pending.", 409));
  }

  let invitation;

  try {
    invitation = await MatchroomInvitation.create({
      room: matchroom._id,
      inviter: req.user._id,
      invitee: inviteeId,
    });
  } catch (error) {
    if (error.code === 11000) {
      return next(new AppError("An invitation is already pending.", 409));
    }
    throw error;
  }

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
  const { roomCode } = req.params;
  const { action, role } = req.body;

  if (!["accept", "decline"].includes(action)) {
    return next(new AppError("Invalid invitation action.", 400));
  }

  if (action === "accept" && !["player", "spectator"].includes(role)) {
    return next(new AppError("Invalid matchroom role.", 400));
  }

  const session = await mongoose.startSession();

  try {
    let result;
    let operationError;

    if (action === "decline") {
      const matchroom = await Matchroom.findOne({ roomCode });

      if (!matchroom) {
        operationError = new AppError("Matchroom not found.", 404);
      } else {
        const invitation = await MatchroomInvitation.findOneAndUpdate(
          {
            room: matchroom._id,
            invitee: req.user._id,
            status: "pending",
          },
          { $set: { status: "declined" } },
          { new: true },
        );

        if (!invitation) {
          const existingInvitation = await MatchroomInvitation.findOne({
            room: matchroom._id,
            invitee: req.user._id,
          });

          operationError = existingInvitation
            ? new AppError(
                "This invitation has already been responded to.",
                409,
              )
            : new AppError("Matchroom invitation not found.", 404);
        } else {
          result = {
            message: "Matchroom invitation declined successfully.",
            invitation,
          };
        }
      }
    } else {
      await session.withTransaction(async () => {
        operationError = null;
        result = null;

       const matchroom = await Matchroom.findOne({roomCode}).session(session);

       if(!matchroom) {
        operationError = new AppError("Matchroom not found.", 404);
        return
       }

       const invitation = await MatchroomInvitation.findOne({
        room:matchroom._id,
        invitee:req.user._id,
        status:"pending",
       }).session(session)

        if (!invitation) {
          const existingInvitation = await MatchroomInvitation.findOne({
            _id: invitationId,
            invitee: req.user._id,
          }).session(session);

          operationError = existingInvitation
            ? new AppError(
                "This invitation has already been responded to.",
                409,
              )
            : new AppError("Matchroom invitation not found.", 404);

          return;
        }

        const matchroom = await Matchroom.findById(invitation.room).session(
          session,
        );

        if (!matchroom) {
          invitation.status = "revoked";
          await invitation.save({ session });

          operationError = new AppError(
            "This matchroom no longer exists.",
            404,
          );
          return;
        }

        if (!["waiting", "ready"].includes(matchroom.status)) {
          invitation.status = "revoked";
          await invitation.save({ session });

          operationError = new AppError(
            "This matchroom is no longer accepting participants.",
            400,
          );
          return;
        }

        const isAlreadyMember = matchroom.members.some(
          (member) => member.user.toString() === req.user._id.toString(),
        );

        if (isAlreadyMember) {
          invitation.status = "accepted";
          await invitation.save({ session });

          result = {
            message: "You are already a member of this matchroom.",
            matchroom,
          };
          return;
        }

        if (role === "spectator" && !matchroom.allowSpectators) {
          operationError = new AppError(
            "This matchroom does not allow spectators.",
            403,
          );
          return;
        }

        if (matchroom.members.length >= matchroom.maxParticipants) {
          operationError = new AppError(
            "This matchroom has reached its participant limit.",
            409,
          );
          return;
        }

        let memberRole = role;

        const playerCount = matchroom.members.filter(
          (member) => member.role === "player",
        ).length;

        if (role === "player" && playerCount >= 2) {
          if (!matchroom.allowSpectators) {
            operationError = new AppError(
              "Both player slots are already occupied.",
              409,
            );
            return;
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

        invitation.status = "accepted";

        await matchroom.save({ session });
        await invitation.save({ session });

        result = {
          message: `Matchroom invitation accepted successfully as ${memberRole}.`,
          matchroom,
        };
      });
    }

    if (operationError) {
      return next(operationError);
    }

    return res.status(200).json(result);
  } catch (error) {
    if (error instanceof mongoose.Error.VersionError) {
      return next(
        new AppError(
          "This matchroom was updated by another user. Please try again.",
          409,
        ),
      );
    }

    return next(error);
  } finally {
    await session.endSession();
  }
};
