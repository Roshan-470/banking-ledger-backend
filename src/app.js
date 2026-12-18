//server ko config karna matlab aap kon konse middlewaare use kar rahe ho aaur kon konse api aapuse kr rahe ho
const express = require("express");
const cookieParser = require("cookie-parser");
const app = express();

//req.body use karel na apan tr titha data read zhala pahije mhanun ithe use karto imp middleware ahe
app.use(express.json()); //client kadun alela json data read karnya karita req.body वापरतो.
app.use(cookieParser()); //Cookies parse करतो.         	req.cookies वापरतो.

//routes required
const authRouter = require("./routes/auth.routes");
const accountRouter = require("./routes/account.routes");
const transactionRoutes = require("./routes/transaction.routes");

console.log("Auth router loaded");
console.log("Account router loaded");

//use routes
app.use("/api/auth", authRouter);
app.use("/api/accounts", accountRouter);
app.use("/api/transactions", transactionRoutes);

module.exports = app;
