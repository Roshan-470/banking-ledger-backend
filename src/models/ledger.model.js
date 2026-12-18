const mongoose = require("mongoose");

const ledgerSchema = new mongoose.Schema({
  account: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "account",
    required: [true, "ledger must be associated with an account"],
    index: true,
    immutable: true,
  },
  amount: {
    type: Number,

    required: [true, "amount is required for creating an account "],
    immutable: true,
  },
  transaction: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "transaction",
    required: [true, "ledger must be associated with an account"],
    index: true,
    immutable: true,
  },
  type: {
    type: String,
    enum: {
      values: ["CREDIT", "DEBIT"],
      message: "type can be either credited or debitedd",
    },
    required: true,
    immutable: true,
  },
});

function preventLedgerModification() {
  throw new Error("Ledger entries cannot be modified and deleted ");
}

// Prevent updates
ledgerSchema.pre("findOneAndUpdate", preventLedgerModification);
ledgerSchema.pre("updateOne", preventLedgerModification);
ledgerSchema.pre("updateMany", preventLedgerModification);

// Prevent deletion
ledgerSchema.pre("findOneAndDelete", preventLedgerModification);
ledgerSchema.pre("deleteOne", preventLedgerModification);
ledgerSchema.pre("deleteMany", preventLedgerModification);

// Prevent document deletion
ledgerSchema.pre(
  "deleteOne",
  { document: true, query: false },
  preventLedgerModification,
);

const ledgerModel = mongoose.model("ledger", ledgerSchema);

module.exports = ledgerModel;
