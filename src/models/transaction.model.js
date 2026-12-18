const mongoose = require("mongoose");
const transactionSchema = new mongoose.Schema(
  {
    fromAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "account",
      required: [true, "transaction must be associated with a from account"],
      index: true, // eka account che purn transaction bagha sathi use karto apan
    },
    toAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "account",
      required: [true, "transaction must be associated with a to account"],
      index: true, // eka account che purn transaction bagha sathi use karto apan
    },
    status: {
      type: String,
      enum: {
        values: ["PENDING", "COMPLETED", "FAILED", "REVERSED"],
        message: "status can be PENDING, COMPLETED, REVERSED  , OR FAILED",
      },
      default: "PENDING",
    },
    amount: {
      type: Number,
      required: [true, "Amount  is required for creating a transaction"],
      min: [0, "transaction amount can be negative "],
    },

    //ye key client side se generate hoti hai backend isse generate nhi karta aaur iss key ki  vajah se ham payment do baar nhi hone dete ...
    idempotencyKey: {
      type: String,
      required: [true, "key is required for creating a transaction "],
      index: true,
      unique: true,
    },
  },
  {
    timestamps: true,
  },
);

const transactionModel = mongoose.model("transaction", transactionSchema);

module.exports = transactionModel;
