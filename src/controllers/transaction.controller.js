const transactionModel = require("../models/transaction.model");
const ledgerModel = require("../models/ledger.model");
const accountModel = require("../models/Account.model");
const mongoose = require("mongoose");

// ==========================================
// 1. CREATE NORMAL TRANSACTION
// ==========================================

async function createTransaction(req, res) {
  const { fromAccount, toAccount, amount, idempotencyKey } = req.body;

  // 1. Validate request
  if (
    !fromAccount ||
    !toAccount ||
    !idempotencyKey ||
    !Number.isFinite(Number(amount)) ||
    Number(amount) <= 0
  ) {
    return res.status(400).json({
      message: "Invalid transaction details",
    });
  }

  if (
    !mongoose.isValidObjectId(fromAccount) ||
    !mongoose.isValidObjectId(toAccount)
  ) {
    return res.status(400).json({
      message: "Invalid account ID",
    });
  }

  // 2. Check idempotency key
  const existingTransaction = await transactionModel.findOne({
    idempotencyKey,
  });

  if (existingTransaction) {
    return res.status(200).json({
      message: `Transaction already exists with status: ${existingTransaction.status}`,
      transaction: existingTransaction,
    });
  }

  // 3. Find accounts
  const fromUserAccount = await accountModel.findById(fromAccount);
  const toUserAccount = await accountModel.findById(toAccount);

  if (!fromUserAccount || !toUserAccount) {
    return res.status(400).json({
      message: "Invalid sender or receiver account",
    });
  }

  // 4. Check account status
  if (
    fromUserAccount.status !== "ACTIVE" ||
    toUserAccount.status !== "ACTIVE"
  ) {
    return res.status(400).json({
      message: "Account is not active",
    });
  }

  // 5. Check balance
  const balance = await fromUserAccount.getBalance();

  if (balance < Number(amount)) {
    return res.status(400).json({
      message: `Insufficient balance. Available: ${balance}`,
    });
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    // 6. Create transaction (PENDING)
    const transaction = (
      await transactionModel.create(
        [
          {
            fromAccount,
            toAccount,
            amount: Number(amount),
            idempotencyKey,
            status: "PENDING",
          },
        ],
        { session },
      )
    )[0];

    // 7. Create debit ledger entry
    await ledgerModel.create(
      [
        {
          account: fromAccount,
          amount: Number(amount),
          transaction: transaction._id,
          type: "DEBIT",
        },
      ],
      { session },
    );

    // 8. Create credit ledger entry
    await ledgerModel.create(
      [
        {
          account: toAccount,
          amount: Number(amount),
          transaction: transaction._id,
          type: "CREDIT",
        },
      ],
      { session },
    );

    // 9. Mark transaction completed
    transaction.status = "COMPLETED";
    await transaction.save({ session });

    // 10. Commit transaction
    await session.commitTransaction();

    return res.status(201).json({
      message: "Transaction completed successfully",
      transaction,
    });
  } catch (error) {
    await session.abortTransaction();

    console.log("Transaction Error:", error);

    return res.status(500).json({
      message: "Transaction failed",
    });
  } finally {
    await session.endSession();
  }
}

// ==========================================
// 2. CREATE INITIAL FUNDS TRANSACTION
// ==========================================

async function createInitialFundsTransaction(req, res) {
  const { toAccount, amount, idempotencyKey } = req.body;

  // 1. Validate request
  if (
    !toAccount ||
    !idempotencyKey ||
    !Number.isFinite(Number(amount)) ||
    Number(amount) <= 0
  ) {
    return res.status(400).json({
      message: "Invalid initial funds details",
    });
  }

  if (!mongoose.isValidObjectId(toAccount)) {
    return res.status(400).json({
      message: "Invalid account ID",
    });
  }

  // 2. Check idempotency
  const existingTransaction = await transactionModel.findOne({
    idempotencyKey,
  });

  if (existingTransaction) {
    return res.status(200).json({
      message: "Transaction already exists",
      transaction: existingTransaction,
    });
  }

  console.log("Received ID:", toAccount);

  console.log("All Accounts:", await accountModel.find({}));

  const toUserAccount = await accountModel.findById(toAccount);

  console.log("Receiver Account:", toUserAccount);
  // 3. Find receiver account
  // const toUserAccount = await accountModel.findById(toAccount);
  console.log(toUserAccount);
  if (!toUserAccount) {
    return res.status(400).json({
      message: "Receiver account not found",
    });
  }

  if (toUserAccount.status !== "ACTIVE") {
    return res.status(400).json({
      message: "Receiver account is not active",
    });
  }

  // 4. Find system user's account
  // Check whether your schema field is user or User.

  const fromUserAccount = await accountModel.findOne({
    // systemUser: true,
    user: req.user._id,
    status: "ACTIVE",
  });

  if (!fromUserAccount) {
    return res.status(404).json({
      message: "System user account not found",
    });
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    // 5. Create transaction (PENDING)
    const transaction = (
      await transactionModel.create(
        [
          {
            fromAccount: fromUserAccount._id,
            toAccount,
            amount: Number(amount),
            idempotencyKey,
            status: "PENDING",
          },
        ],
        { session },
      )
    )[0];

    // 6. Create debit ledger entry
    await ledgerModel.create(
      [
        {
          account: fromUserAccount._id,
          amount: Number(amount),
          transaction: transaction._id,
          type: "DEBIT",
        },
      ],
      { session },
    );

    // 7. Create credit ledger entry
    await ledgerModel.create(
      [
        {
          account: toAccount,
          amount: Number(amount),
          transaction: transaction._id,
          type: "CREDIT",
        },
      ],
      { session },
    );

    // 8. Mark transaction completed
    transaction.status = "COMPLETED";
    await transaction.save({ session });

    // 9. Commit transaction
    await session.commitTransaction();

    return res.status(201).json({
      message: "Initial funds transaction completed successfully",
      transaction,
    });
  } catch (error) {
    await session.abortTransaction();

    console.log("Initial Funds Error:", error);

    return res.status(500).json({
      message: "Initial funds transaction failed",
    });
  } finally {
    await session.endSession();
  }
}

// ==========================================
// EXPORT CONTROLLERS
// ==========================================

module.exports = {
  createTransaction,
  createInitialFundsTransaction,
};
