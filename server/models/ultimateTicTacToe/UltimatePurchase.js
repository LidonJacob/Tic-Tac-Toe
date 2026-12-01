import mongoose from "mongoose";

const ultimatePurchaseSchema = new mongoose.Schema({}, { timestamps: true });

const UltimatePurchase = mongoose.model(
  "UltimatePurchase",
  ultimatePurchaseSchema,
);

export default UltimatePurchase;
