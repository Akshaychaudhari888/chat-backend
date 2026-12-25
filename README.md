# Chat Backend – Node.js, TypeScript, MySQL & Firebase

A RESTful chat backend built using Node.js, Express, TypeScript, Prisma ORM, MySQL, and Firebase Firestore. It supports one-to-one conversations, message storage, read receipts, and last-seen tracking.

## Tech Stack

- Node.js
- TypeScript
- Express.js
- MySQL
- Prisma ORM
- Firebase Firestore
- Firebase Admin SDK
- JWT Authentication
- bcryptjs

## Features

- User registration and login.
- JWT-based authentication.
- Create or retrieve one-to-one chats.
- Prevent duplicate one-to-one chats.
- Send and retrieve messages using Firebase Firestore.
- Retrieve messages in chronological order.
- Message pagination using a limit parameter.
- Mark messages as read.
- Track last-seen messages per user.
- List all chats belonging to an authenticated user.
- Chat membership authorization.

## Database Architecture

### MySQL (Prisma)

Stores relational data:

- User
- Chat
- ChatMember

### Firebase Firestore

Stores real-time chat-related data:

- Messages
- Read receipts
- Last-seen information

## Project Structure

```text
chat-backend/
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── src/
│   ├── config/
│   │   ├── firebase.ts
│   │   └── prisma.ts
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── services/
│   ├── app.ts
│   └── server.ts
├── .env.example
├── .gitignore
├── package.json
├── prisma.config.ts
└── tsconfig.json
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd chat-backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root.

```env
PORT=5000
NODE_ENV=development
DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/chat_backend"
JWT_SECRET="your_secure_random_secret"
```

Replace the database credentials and JWT secret with your own values.

### 4. Configure MySQL

Create a database named:

```sql
CREATE DATABASE chat_backend;
```

Run Prisma migrations:

```bash
npx prisma migrate deploy
```

Generate Prisma Client if needed:

```bash
npx prisma generate
```

### 5. Configure Firebase

1. Create a Firebase project.
2. Enable Cloud Firestore.
3. Generate a Firebase Admin SDK service account key.
4. Save the JSON file in the project root as `firebase-service-account.json`.

**Security:** Never commit the Firebase service account file or `.env` to GitHub.

### 6. Run the application

Development:

```bash
npm run dev
```

Production build:

```bash
npm run build
npm start
```

Server runs on:

```text
http://localhost:5000
```

## API Documentation

All chat and user APIs require JWT authentication.

Header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

### 1. Register User

`POST /auth/register`

Request:

```json
{
  "name": "Akshay",
  "email": "akshay@example.com",
  "password": "Password@123"
}
```

### 2. Login User

`POST /auth/login`

Request:

```json
{
  "email": "akshay@example.com",
  "password": "Password@123"
}
```

Returns a JWT token.

### 3. Create or Get Chat

`POST /chat/create`

Request:

```json
{
  "userBId": "USER_ID"
}
```

The authenticated user is used as the first participant.

### 4. Send Message

`POST /chat/:chatId/message/send`

Request:

```json
{
  "text": "Hello!"
}
```

The sender ID is obtained from the authenticated user.

### 5. Get Messages

`GET /chat/:chatId/messages?limit=50`

Returns messages ordered chronologically.

### 6. Mark Message as Read

`POST /chat/:chatId/message/:messageId/read`

Records the authenticated user's read receipt in Firestore.

### 7. Update Last Seen

`POST /chat/:chatId/lastseen`

Request:

```json
{
  "messageId": "MESSAGE_ID"
}
```

Updates the authenticated user's last-seen message in Firestore.

### 8. Get User Chats

`GET /user/:userId/chats`

Returns the user's chats, including chat IDs and member details.

## Health Check

`GET /health`

Checks whether the backend server is running.

## Security

- Passwords are hashed using bcrypt.
- JWT authentication protects chat endpoints.
- Chat membership is validated before accessing chat data.
- User identity is derived from the authenticated token.
- Environment variables and Firebase credentials are excluded from Git.

## Notes

This project implements one-to-one chat functionality. Group chats and message editing/deletion are optional enhancements and are not included in the current implementation.

## Author

Akshay Chaudhari
