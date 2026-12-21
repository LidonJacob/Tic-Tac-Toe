import mongoose from "mongoose";
import Matchroom from "../models/Matchroom.js";
import { randomInt } from "node:crypto";
import Friendship from "../models/Friendship.js";
import MatchroomInvitation from "../models/MatchroomInvitation.js";
import AppError from "../error/AppError.js";

const generateRoomCode = () =>
  randomInt(36 ** 6)
    .toString(36)
    .padStart(6, "0")
    .toUpperCase();

export const createMatchroom = async (req, res, next) => {
  const {
    gameType,
    visibility = "private",
    maxParticipants = 4,
    allowSpectators = true,
  } = req.body;

  if (!["tic-tac-toe", "ultimate-tic-tac-toe"].includes(gameType)) {
    return next(new AppError("Please select a valid game type", 400));
  }

  if (!["private", "friends", "public"].includes(visibility)) {
    return next(new AppError("Please select a valid room visibility", 400));
  }

  if (
    !Number.isInteger(maxParticipants) ||
    maxParticipants < 2 ||
    maxParticipants > 4
  ) {
    return next(new AppError("Room capacity must be between 2 and 4", 400));
  }

  if (typeof allowSpectators !== "boolean") {
    return next(new AppError("Invalid spectator setting", 400));
  }

  let roomCode;

  do {
    roomCode = generateRoomCode();
  } while (await Matchroom.exists({ roomCode }));

  const matchroom = await Matchroom.create({
    host: req.user._id,
    gameType,
    visibility,
    roomCode,
    maxParticipants,
    allowSpectators,
    members: [
      {
        user: req.user._id,
        role: "player",
        isReady: false,
      },
    ],
  });

  return res.status(201).json({
    message: "Matchroom created successfully",
    matchroom,
  });
};

export const getMyMatchrooms = async (req, res) => {
  const matchrooms = await Matchroom.find({
    "members.user": req.user._id,
  }).sort({ updatedAt: -1 });

  return res.status(200).json({
    matchrooms,
  });
};

export const getMatchroom = async (req, res, next) => {
  const { roomId } = req.params;

  if (!mongoose.isValidObjectId(roomId)) {
    return next(new AppError("Invalid matchroom ID.", 400));
  }

  const matchroom = await Matchroom.findById(roomId).populate(
    "host members.user",
    "username avatar",
  );

  if (!matchroom) {
    return next(new AppError("Matchroom not found.", 404));
  }

  const isMember = matchroom.members.some(
    (member) => member.user?._id?.toString() === req.user._id.toString(),
  );

  if (matchroom.visibility === "private" && !isMember) {
    return next(new AppError("You do not have access to this room.", 403));
  }

  if (matchroom.visibility === "friends" && !isMember) {
    const isFriend = await Friendship.exists({
      status: "accepted",
      $or: [
        { requester: matchroom.host._id, recipient: req.user._id },
        { requester: req.user._id, recipient: matchroom.host._id },
      ],
    });

    if (!isFriend) {
      return next(new AppError("You do not have access to this room.", 403));
    }
  }

  return res.status(200).json({
    matchroom,
  });
};

export const joinMatchroom = async (req, res, next) => {
  const { roomCode, role = "player" } = req.body;

  if (!["player", "spectator"].includes(role)) {
    return next(new AppError("Please select a valid room role.", 400));
  }

  if (typeof roomCode !== "string" || !roomCode.trim()) {
    return next(new AppError("Please provide a valid room code", 400));
  }

  const normalizedRoomCode = roomCode.trim().toUpperCase();
  const session = await mongoose.startSession();

  let matchroom;
  let result;
  let operationError;

  try {
    await session.withTransaction(async () => {
      matchroom = null;
      result = null;
      operationError = null;

      matchroom = await Matchroom.findOne({
        roomCode: normalizedRoomCode,
      }).session(session);

      if (!matchroom) {
        operationError = new AppError("Matchroom not found.", 404);
        return;
      }

      if (!["waiting", "ready"].includes(matchroom.status)) {
        operationError = new AppError(
          "This matchroom is no longer accepting members",
          400,
        );
        return;
      }

      const existingMember = matchroom.members.find(
        (member) => member.user.toString() === req.user._id.toString(),
      );

      if (existingMember) {
        result = {
          message: "You are already a member of this matchroom",
          matchroom,
        };
        return;
      }

      if (matchroom.visibility === "private") {
        const invitation = await MatchroomInvitation.findOne({
          room: matchroom._id,
          invitee: req.user._id,
          status: "pending",
        }).session(session);

        if (!invitation) {
          operationError = new AppError(
            "You will need an invitation to join this private room",
            403,
          );
          return;
        }
      }

      if (matchroom.visibility === "friends") {
        const friendship = await Friendship.findOne({
          status: "accepted",
          $or: [
            { requester: matchroom.host, recipient: req.user._id },
            { requester: req.user._id, recipient: matchroom.host },
          ],
        }).session(session);

        if (!friendship) {
          operationError = new AppError(
            "only the host's friends can join this room",
            403,
          );
          return;
        }
      }

      if (matchroom.members.length >= matchroom.maxParticipants) {
        operationError = new AppError("This matchroom is full.", 400);
        return;
      }

      const playerCount = matchroom.members.filter(
        (member) => member.role === "player",
      ).length;

      let memberRole = role;

      if (role === "player" && playerCount >= 2) {
        if (!matchroom.allowSpectators) {
          operationError = new AppError("Both player slots are occupied.", 400);
          return;
        }

        memberRole = "spectator";
      }

      if (memberRole === "spectator" && !matchroom.allowSpectators) {
        operationError = new AppError(
          "Spectators are not allowed in this room.",
          403,
        );
        return;
      }

      if (matchroom.visibility === "private") {
        const invitation = await MatchroomInvitation.findOneAndUpdate(
          {
            room: matchroom._id,
            invitee: req.user._id,
            status: "pending",
          },
          { $set: { status: "accepted" } },
          { new: true, session },
        );

        if (!invitation) {
          operationError = new AppError(
            "This invitation has already been responded to.",
            409,
          );
          return;
        }
      }

      matchroom.members.push({
        user: req.user._id,
        role: memberRole,
        isReady: false,
      });

      await matchroom.save({ session });

      result = {
        message: `joined matchroom successfully as ${memberRole}.`,
        matchroom,
      };
    });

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

export const leaveMatchroom = async (req, res, next) => {
  const { roomId } = req.params;

  if (!mongoose.isValidObjectId(roomId)) {
    return next(new AppError("Invalid matchroom ID", 400));
  }

  const matchroom = await Matchroom.findById(roomId);

  if (!matchroom) {
    return next(new AppError("Matchroom not found", 404));
  }

  const memberIndex = matchroom.members.findIndex(
    (member) => member.user.toString() === req.user._id.toString(),
  );

  if (memberIndex === -1) {
    return next(new AppError("You are not a member of this matchroom.", 403));
  }

  matchroom.members.splice(memberIndex, 1);

  const isHost = matchroom.host.toString() === req.user._id.toString();

  if (isHost && matchroom.members.length === 0) {
    matchroom.status = "cancelled";
  } else if (isHost) {
    matchroom.host = matchroom.members[0].user;
  }

  if (["waiting", "ready"].includes(matchroom.status)) {
    matchroom.members.forEach((member) => {
      if (member.role === "player") {
        member.isReady = false;
      }
    });

    matchroom.status = "waiting";
  }

  await matchroom.save();

  return res.status(200).json({
    message: "You left the matchroom successfully",
    matchroom,
  });
};
