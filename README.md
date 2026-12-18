# Banking Ledger Backend

A backend application built using Node.js, Express.js and MongoDB that implements account management and transaction processing using a ledger-based architecture.

## 🚀 Features

- User Registration and Login
- JWT Authentication
- Cookie-based Authentication
- System User Authentication
- Account Management
- Account Balance Calculation using Ledger Entries
- Money Transfer Between Accounts
- Initial Funds Transaction
- Idempotency Key Support
- MongoDB Transactions
- Debit and Credit Ledger Entries
- Account Status Management

## 🛠️ Tech Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcrypt
- Cookie Parser

## 📁 Project Structure

```text
backend_1/
│
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── app.js
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── server.js
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
```

### 2. Navigate to project directory

```bash
cd backend_1
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the root directory.

Copy the variables from `.env.example` and provide your own values.

```env
PORT=3000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

### 5. Start the server

```bash
npm start
```

Or, if you use Nodemon:

```bash
npm run dev
```

## 🔐 Authentication

The application uses JWT-based authentication.

Protected routes require a valid authentication token.

System-level operations are protected using system user authorization middleware.

## 💳 Transaction Flow

The application follows a ledger-based transaction approach.

1. Validate transaction details.
2. Validate idempotency key.
3. Verify sender and receiver accounts.
4. Check account status.
5. Calculate sender balance using ledger entries.
6. Create a pending transaction.
7. Create debit ledger entry.
8. Create credit ledger entry.
9. Mark transaction as completed.
10. Commit MongoDB transaction.

## 📡 API Endpoints

| Method | Endpoint                                 | Description        |
| ------ | ---------------------------------------- | ------------------ |
| POST   | `/api/auth/register`                     | Register user      |
| POST   | `/api/auth/login`                        | Login user         |
| POST   | `/api/accounts/`                         | Create account     |
| GET    | `/api/accounts/`                         | Get accounts       |
| POST   | `/api/transactions/`                     | Create transaction |
| POST   | `/api/transactions/system/initial-funds` | Add initial funds  |

_Update these endpoints according to your actual route definitions._

## 🔑 Environment Variables

| Variable   | Description               |
| ---------- | ------------------------- |
| PORT       | Server port               |
| MONGO_URI  | MongoDB connection string |
| JWT_SECRET | JWT signing secret        |

## ⚠️ Important Note

This project is developed for learning and backend engineering practice.

It is not a production-ready banking system.

## 👨‍💻 Author

Roshan

## 📄 License

This project is licensed under the MIT License.

```

```
