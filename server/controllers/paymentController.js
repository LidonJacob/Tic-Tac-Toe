import crypto from "crypto";
import UltimatePurchase from "../models/ultimateTicTacToe/UltimatePurchase.js";
import CrosswordPurchase from "../models/crossword/CrosswordPurchase.js";
import User from "../models/User.js";
import mongoose from "mongoose";
import AppError from "../error/AppError.js";

const CROSSWORD_PREMIUM_AMOUNT = 7500;

const completeCrosswordPurchase = async (purchase, transaction, userId) => {
  if (
    transaction.amount !== CROSSWORD_PREMIUM_AMOUNT ||
    transaction.currency !== "KES" ||
    transaction.reference !== purchase.reference ||
    transaction.metadata?.product !== "crossword-premium" ||
    transaction.metadata?.userId !== userId.toString() ||
    transaction.metadata?.purchaseId !== purchase._id.toString()
  ) {
    throw new Error("PAYMENT_DETAILS_MISMATCH");
  }

  const session = await mongoose.startSession();

  try {
    const result = await session.withTransaction(async () => {
      const updatedPurchase = await CrosswordPurchase.findOneAndUpdate(
        { _id: purchase._id, status: "pending" },
        {
          status: "success",
          paystackTransactionId: transaction.id,
          verifiedAt: new Date(),
        },
        { returnDocument: "after", session },
      );
      if (!updatedPurchase) {
        return false;
      }
      return true;
    });

    return result;
  } finally {
    await session.endSession();
  }
};

export const initializeCrosswordPayment = async (req, res) => {
  const existingPurchase = await CrosswordPurchase.findOne({
    user: req.user._id,
    status: "success",
  });
  if (existingPurchase) {
    throw new AppError("Crossword Premium is already unlocked", 409);
  }

  const pendingPurchase = await CrosswordPurchase.findOne({
    user: req.user._id,
    status: "pending",
  });
  if (pendingPurchase) {
    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${pendingPurchase.reference}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
      },
    );
    const data = await response.json();

    if (!response.ok || !data.status) {
      throw new AppError(
        "Unable to check your existing payment. Please try again.",
        502,
      );
    }

    if (data.data.status === "success") {
      await completeCrosswordPurchase(pendingPurchase, data.data, req.user._id);
      return res.status(200).json({
        message:
          "Your previous payment was successfull.Crossword Premium is now unlocked",
        hasCrosswordAccess: true,
      });
    }
    if (data.data.status === "failed" || data.data.status === "abandoned") {
      await pendingPurchase.updateOne({ status: "failed" });
    } else {
      throw new AppError(
        "You already have an unresolved payment. Please verify it before starting another one.",
        409,
      );
    }
  }

  const reference = `crossword_${crypto.randomUUID()}`;

  const purchase = await CrosswordPurchase.create({
    user: req.user._id,
    reference,
    amount: CROSSWORD_PREMIUM_AMOUNT,
    currency: "KES",
  });

  const response = await fetch(
    "https://api.paystack.co/transaction/initialize",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: req.user.email,
        amount: CROSSWORD_PREMIUM_AMOUNT,
        currency: "KES",
        reference,
        callback_url: `${process.env.CLIENT_URL}/crossword-purchase`,
        metadata: {
          product: "crossword-premium",
          userId: req.user._id.toString(),
          purchaseId: purchase._id.toString(),
        },
      }),
    },
  );

  const data = await response.json();

  if (!response.ok || !data.status) {
    await CrosswordPurchase.findByIdAndUpdate(purchase._id, {
      status: "failed",
    });

    throw new AppError(
      data.message || "unable to initialize Crossword premium payment",
      502,
    );
  }

  res.status(200).json({
    status: "success",
    authorizationUrl: data.data.authorization_url,
    reference: data.data.reference,
  });
};

export const verifyCrosswordPayment = async (req, res) => {
  const { reference } = req.body;

  if (
    typeof reference !== "string" ||
    !/^crossword_[a-f0-9-]{36}$/i.test(reference)
  ) {
    throw new AppError("invalid payment reference.", 400);
  }
  const purchase = await CrosswordPurchase.findOne({
    reference,
    user: req.user._id,
  });

  if (!purchase) {
    throw new AppError("Crossword premium payment not found.", 404);
  }

  if (purchase.status === "success") {
    return res.status(200).json({
      message: "Crossword Premium is already unlocked.",
      hasCrosswordAccess: true,
    });
  }

  if (purchase.status !== "pending") {
    throw new AppError("This payment cannot be verified.", 400);
  }

  const response = await fetch(
    `https://api.paystack.co/transaction/verify/${reference}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
    },
  );
  const data = await response.json();

  if (!response.ok || !data.status) {
    throw new AppError(data.message || "Payment verification failed.", 502);
  }

  if (data.data.status !== "success") {
    throw new AppError("Payment was not successfull", 400);
  }

  const completed = await completeCrosswordPurchase(
    purchase,
    data.data,
    req.user._id,
  );

  if (!completed) {
    const latestPurchase = await CrosswordPurchase.findById(purchase._id);

    if (latestPurchase?.status === "success") {
      return res.status(200).json({
        message: "Crossword Premium is already unlocked.",
        hasCrosswordAccess: true,
      });
    }
    throw new AppError("This purchase has already been processed", 409);
  }

  return res.status(200).json({
    message: "Crossword Premium Unlocked Successfully",
    hasCrosswordAccess: true,
  });
};

const completeUltimatePurchase = async (purchase, transaction, userId) => {
  if (
    transaction.amount !== 10000 ||
    transaction.currency !== "KES" ||
    transaction.reference !== purchase.reference ||
    transaction.metadata?.product !== "ultimate-tic-tac-toe" ||
    transaction.metadata?.userId !== userId.toString() ||
    transaction.metadata?.purchaseId !== purchase._id.toString()
  ) {
    throw new Error("PAYMENT_DETAILS_MISMATCH");
  }

  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const updatedPurchase = await UltimatePurchase.findOneAndUpdate(
        { _id: purchase._id, status: "pending" },
        {
          status: "success",
          paystackTransactionId: transaction.id,
          verifiedAt: new Date(),
        },
        { returnDocument: "after", session },
      );

      if (!updatedPurchase) {
        throw new Error("PURCHASE_ALREADY_PROCESSED");
      }

      const updatedUser = await User.updateOne(
        { _id: userId },
        { hasUltimateAccess: true },
        { session },
      );

      if (updatedUser.matchedCount === 0) {
        throw new Error("User account not found");
      }
    });
  } finally {
    await session.endSession();
  }
};

export const initializeUltimatePayment = async (req, res) => {
  let purchase;
  try {
    const existingPurchase = await UltimatePurchase.findOne({
      user: req.user._id,
      status: "success",
    });

    if (existingPurchase) {
      return res.status(409).json({
        message: "Ultimate Tic-Tac-Toe is already unlocked",
      });
    }

    const pendingPurchase = await UltimatePurchase.findOne({
      user: req.user._id,
      status: "pending",
    });

    if (pendingPurchase) {
      const response = await fetch(
        `https://api.paystack.co/transaction/verify/${pendingPurchase.reference}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
            "Content-Type": "application/json",
          },
        },
      );
      const data = await response.json();

      if (!response.ok || !data.status) {
        return res.status(502).json({
          message: "Unable to check your existing payment. Please try again",
        });
      }

      if (data.data.status === "success") {
        await completeUltimatePurchase(
          pendingPurchase,
          data.data,
          req.user._id,
        );
        return res.status(200).json({
          message:
            "Your previous payment was successfull. Ultimate Tic-Tac-Toe is now unlocked",
          hasUltimateAccess: true,
        });
      }

      if (data.data.status === "failed" || data.data.status === "abandoned") {
        await pendingPurchase.updateOne({ status: "failed" });
      } else {
        return res.status(409).json({
          message:
            "You already have an unresolved payment. Please Verify it before starting another one",
        });
      }
    }

    const reference = `ultimate_${crypto.randomUUID()}`;

    purchase = await UltimatePurchase.create({
      user: req.user._id,
      reference,
      amount: 10000,
      currency: "KES",
    });

    const response = await fetch(
      "https://api.paystack.co/transaction/initialize",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: req.user.email,
          amount: 10000,
          currency: "KES",
          reference,
          callback_url: `${process.env.CLIENT_URL}/ultimate-purchase`,
          metadata: {
            product: "ultimate-tic-tac-toe",
            userId: req.user._id.toString(),
            purchaseId: purchase._id.toString(),
          },
        }),
      },
    );

    const data = await response.json();

    if (!response.ok || !data.status) {
      await purchase.updateOne({ status: "failed" });
      return res
        .status(400)
        .json({ message: data.message || "unable to initialize payment" });
    }

    return res.status(200).json({
      authorizationUrl: data.data.authorization_url,
      reference: data.data.reference,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message:
          "You already have an unresolved payment. Please Verify it before starting another one",
      });
    }
    console.error("payment initialization error:", error.message);

    return res.status(500).json({
      message: "unable to initialize payment",
    });
  }
};

export const verifyUltimatePayment = async (req, res) => {
  let purchase;
  try {
    const { reference } = req.body;

    if (
      typeof reference !== "string" ||
      !/^ultimate_[a-f0-9-]{36}$/i.test(reference)
    ) {
      return res.status(400).json({
        message: "Payment reference is required",
      });
    }

    purchase = await UltimatePurchase.findOne({
      reference,
      user: req.user._id,
    });

    if (!purchase) {
      return res.status(400).json({
        message: "Payment not found",
      });
    }

    if (purchase.status === "success") {
      return res.status(200).json({
        message: "Payment already verified",
        hasUltimateAccess: true,
      });
    }

    if (purchase.status !== "pending") {
      return res.status(400).json({
        message: "This payment cannot be verified",
      });
    }

    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${reference}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
      },
    );
    const data = await response.json();

    if (!response.ok || !data.status) {
      return res
        .status(400)
        .json({ message: data.message || "Payment verification failed" });
    }

    if (data.data.status !== "success") {
      return res.status(400).json({
        message: "Payment was not successfull",
      });
    }

    await completeUltimatePurchase(purchase, data.data, req.user._id);

    return res.status(200).json({
      message: "Ultimate Tic-Tac-Toe unlocked successfully",
      hasUltimateAccess: true,
    });
  } catch (error) {
    if (error.message === "PURCHASE_ALREADY_PROCESSED" && purchase) {
      const latestPurchase = await UltimatePurchase.findById(purchase?._id);

      if (latestPurchase?.status === "success") {
        return res.status(200).json({
          message: "Payment already verified",
          hasUltimateAccess: true,
        });
      }

      return res.status(409).json({
        message: "This purchase has already been processed",
      });
    }
    console.error("payment verification error:", error.message);

    return res.status(500).json({
      message: "unable to verify payment",
    });
  }
};

const verifyPaystackWebhookSignature = (req) => {
  const rawBody = req.rawBody;

  if (!rawBody) return false;

  const newSignature = req.headers["paystack-signature"];

  if (newSignature !== undefined) {
    const parts = newSignature.split(",");

    let timestamp;

    const signatures = [];

    for (const part of parts) {
      const [key, ...values] = part.trim().split("=");
      const value = values.join("=");

      if (key === "t") {
        if (timestamp !== undefined || !/^\d+$/.test(value)) {
          return false;
        }
        timestamp = value;
      }

      if (key === "v1") {
        const separator = value.indexOf(":");

        if (separator !== -1) {
          signatures.push(value.slice(separator + 1));
        }
      }
    }

    if (!timestamp || signatures.length === 0) {
      return false;
    }

    if (Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp)) > 300) {
      return false;
    }

    if (!process.env.PAYSTACK_WEBHOOK_SECRET) {
      return false;
    }

    const expectedSignature = crypto
      .createHmac("sha512", process.env.PAYSTACK_WEBHOOK_SECRET)
      .update(`${timestamp}.`)
      .update(rawBody)
      .digest();

    return signatures.some((signature) => {
      if (!/^[a-f0-9]{128}$/i.test(signature)) return false;

      return crypto.timingSafeEqual(
        Buffer.from(signature, "hex"),
        expectedSignature,
      );
    });
  }

  const legacySignature = req.headers["x-paystack-signature"];

  if (
    typeof legacySignature !== "string" ||
    !/^[a-f0-9]{128}$/i.test(legacySignature) ||
    !process.env.PAYSTACK_SECRET_KEY
  ) {
    return false;
  }

  const expectedSignature = crypto
    .createHmac("sha512", process.env.PAYSTACK_SECRET_KEY)
    .update(rawBody)
    .digest();

  return crypto.timingSafeEqual(
    Buffer.from(legacySignature, "hex"),
    expectedSignature,
  );
};

export const handlePaystackWebhook = async (req, res) => {
  if (!req.rawBody) {
    return res.sendStatus(400);
  }

  if (!verifyPaystackWebhookSignature(req)) {
    return res.sendStatus(401);
  }

  if (req.body.event !== "charge.success") {
    return res.sendStatus(200);
  }

  let purchase;
  let isCrosswordPurchase = false;
  try {
    const transaction = req.body.data;

    if (!transaction || typeof transaction.reference !== "string") {
      return res.sendStatus(400);
    }

    purchase = await UltimatePurchase.findOne({
      reference: transaction.reference,
    });

    if (!purchase) {
      purchase = await CrosswordPurchase.findOne({
        reference: transaction.reference,
      });

      isCrosswordPurchase = Boolean(purchase);
    }

    if (purchase?.status === "success") {
      return res.sendStatus(200);
    }

    if (!purchase) {
      return res.sendStatus(200);
    }

    if (!purchase.user) {
      return res.sendStatus(200);
    }

    if (purchase.status !== "pending") {
      return res.sendStatus(200);
    }

    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${transaction.reference}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
      },
    );

    const verification = await response.json();

    if (!response.ok || verification.status !== true) {
      return res.sendStatus(502);
    }

    const verifiedTransaction = verification.data;

    if (verifiedTransaction.status !== "success") {
      return res.sendStatus(200);
    }
    if (isCrosswordPurchase) {
      const completed = await completeCrosswordPurchase(
        purchase,
        verifiedTransaction,
        purchase.user,
      );

      if (!completed) {
        const latestPurchase = await CrosswordPurchase.findById(purchase._id);

        if (latestPurchase?.status === "success") {
          return res.sendStatus(200);
        }
        return res.sendStatus(500);
      }
    } else {
      await completeUltimatePurchase(
        purchase,
        verifiedTransaction,
        purchase.user,
      );
    }

    return res.sendStatus(200);
  } catch (error) {
    if (error.message === "PAYMENT_DETAILS_MISMATCH") {
      console.error("paystack payment details mismatch:", purchase?.reference);
      return res.sendStatus(200);
    }

    if (error.message === "PURCHASE_ALREADY_PROCESSED" && purchase) {
      const purchaseModel = isCrosswordPurchase
        ? CrosswordPurchase
        : UltimatePurchase;

      const latestPurchase = await purchaseModel.findById(purchase._id);

      if (latestPurchase?.status === "success") {
        return res.sendStatus(200);
      }
    }
    console.error("Paystack webhook error:", error.message);

    return res.sendStatus(500);
  }
};
