import mongoose from "mongoose";

const ultimatePurchaseSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    reference: {
      type: String,
      required: true,
      unique: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      required: true,
      default: "KES",
    },
    status: {
      type: String,
      enum: ["pending", "success", "failed"],
      default: "pending",
      required: true,
    },
    paystackTransactionId: {
      type: String,
    },
    verifiedAt: {
      type: Date,
    },
  },
  { timestamps: true },
);

ultimatePurchaseSchema.index(
  { user: 1 },
  { unique: true, partialFilterExpression: { status: "pending" } },
);
const UltimatePurchase = mongoose.model(
  "UltimatePurchase",
  ultimatePurchaseSchema,
);

export default UltimatePurchase;
