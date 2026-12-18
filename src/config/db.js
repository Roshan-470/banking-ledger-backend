require("dotenv").config();

//mongoose he odm library ahe .जे Node.js आणि MongoDB यांच्यामध्ये connection आणि interaction सोपे करते.
const mongoose = require("mongoose");

const connectToDb = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected successfully");
  } catch (error) {
    console.log("Database connection failed:", error);
    process.exit(1);
  }
};

module.exports = connectToDb;
