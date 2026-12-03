import crypto from "crypto";
import UltimatePurchase from "../models/ultimateTicTacToe/UltimatePurchase.js";
import User from "../models/User.js";
import mongoose from "mongoose";

export const initializeUltimatePayment = async (req, res) => {
  let purchase;
  try {
    if (req.user.hasUltimateAccess) {
      return res.status(409).json({
        message: "Ultimate Tic-Tac-Toe is already unlocked",
      });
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

    if (!reference) {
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

    if (
      (data.data.amount !== 10000 ||
        data.data.currency !== "KES" ||
        data.data.reference !== reference ||
      data.data.metadata?.product !== "ultimate-tic-tac-toe" ||
        data.data.metadata?.userId !== req.user._id.toString() ||
        data.data.metadata?.purchaseId !== purchase._id.toString())
    ) {
      return res.status(400).json({
        message: "Paymennt details do not match",
      });
    }

    const session = await mongoose.startSession();

    try {
      await session.withTransaction(async () => {
        const updatedPurchase = await UltimatePurchase.findOneAndUpdate(
          //which purchase
          {
            _id: purchase._id,
            status: "pending",
          },
          //what to update
          {
            status: "success",
            paystackTransactionId: data.data.id,
            verifiedAt: new Date(),
          },
          //options. new returns the updated document. session makes the operation part of our transcation
          {
            new: true,
            session,
          },
        );

        if (!updatedPurchase) {
          throw new Error("PURCHASE_ALREADY_PROCESSED");
        }

        const updatedUser = await User.updateOne(
          { _id: req.user._id },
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
