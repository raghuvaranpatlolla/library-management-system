# Library Management System API

A RESTful backend API for managing books, members, and borrowing activity in a library. The project is built with Node.js, Express.js, MongoDB, JWT authentication, bcrypt password hashing, role-based authorization, and request validation.

## Features

- Member registration and login with JWT
- Password hashing with bcrypt
- Role-based access control for `member` and `librarian`
- Book CRUD APIs for librarians
- Authenticated book browsing for all users
- Borrow and return APIs for members
- Member management APIs for librarians
- Current borrowed books API for members
- Search, category filter, and pagination for books
- Centralized JSON error responses

## Tech Stack

- Node.js
- Express.js
- MongoDB with Mongoose
- JSON Web Token
- bcrypt
- express-validator
- dotenv
- cors

## Project Structure

```text
library-management-system/
|-- config/
|   `-- db.js
|-- controllers/
|   |-- authController.js
|   |-- bookController.js
|   `-- memberController.js
|-- middleware/
|   |-- authMiddleware.js
|   |-- errorMiddleware.js
|   |-- roleMiddleware.js
|   `-- validateMiddleware.js
|-- models/
|   |-- Book.js
|   |-- Borrow.js
|   `-- User.js
|-- routes/
|   |-- authRoutes.js
|   |-- bookRoutes.js
|   `-- memberRoutes.js
|-- validators/
|   `-- validationRules.js
|-- .env
|-- server.js
|-- package.json
`-- README.md
```

## Setup

1. Install dependencies:

```bash
npm install
```

2. Update `.env`:

```env
PORT=5000
DATABASE_URL=mongodb://127.0.0.1:27017/library-management-system
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=1d
```

3. Start MongoDB locally or use a hosted MongoDB connection string.

4. Run the API:

```bash
npm run dev
```

Production start command:

```bash
npm start
```

The server runs at `http://localhost:5000`.

## Creating a Librarian

Members can self-register, but librarian accounts should be created by an administrator. Generate a password hash:

```bash
node -e "require('bcrypt').hash('change-me', 10).then(console.log)"
```

Insert a librarian in MongoDB:

```js
db.users.insertOne({
  name: "Admin Librarian",
  email: "librarian@library.com",
  password: "<bcrypt-hashed-password>",
  role: "librarian",
  createdAt: new Date(),
  updatedAt: new Date()
})
```

Then log in with `/api/auth/login`.

## Environment Variables

| Variable | Description |
| --- | --- |
| `PORT` | Server port |
| `DATABASE_URL` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign JWTs |
| `JWT_EXPIRES_IN` | JWT expiry, such as `1d` or `7d` |

## API Base URL

```text
http://localhost:5000/api
```

Protected routes require:

```text
Authorization: Bearer <token>
```

## Authentication

### Register Member

`POST /api/auth/register`

```json
{
  "name": "Rohith Kumar",
  "email": "rohith@example.com",
  "password": "password123"
}
```

### Login

`POST /api/auth/login`

```json
{
  "email": "rohith@example.com",
  "password": "password123"
}
```

Both endpoints return a JWT token and user details.

## Books

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/books` | Authenticated | Get books with pagination, search, and category filter |
| `GET` | `/api/books/:id` | Authenticated | Get one book |
| `POST` | `/api/books` | Librarian | Add a book |
| `PUT` | `/api/books/:id` | Librarian | Update a book |
| `DELETE` | `/api/books/:id` | Librarian | Delete a book |

Book creation body:

```json
{
  "title": "Clean Code",
  "author": "Robert C. Martin",
  "isbn": "978-0132350884",
  "category": "Programming",
  "quantity": 5,
  "availableQuantity": 5
}
```

`availableQuantity` is optional on create. If omitted, it defaults to `quantity`.

Supported book query parameters:

```text
GET /api/books?search=clean&category=Programming&page=1&limit=10
```

## Borrowing

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/books/:id/borrow` | Member | Borrow an available book |
| `POST` | `/api/books/:id/return` | Member | Return a currently borrowed book |
| `GET` | `/api/members/me/books` | Member | View current borrowed books |

Borrowing rules:

- The book must exist.
- `availableQuantity` must be greater than `0`.
- A member cannot borrow the same book twice before returning it.
- Librarians cannot borrow or return books.

## Members

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/members` | Librarian | Get all registered members |
| `DELETE` | `/api/members/:id` | Librarian | Delete a member account |

## Data Models

### User

- `name`
- `email`
- `password`
- `role`: `member` or `librarian`
- `createdAt`
- `updatedAt`

### Book

- `title`
- `author`
- `isbn`
- `category`
- `quantity`
- `availableQuantity`
- `createdAt`
- `updatedAt`

### Borrow

- `memberId`
- `bookId`
- `borrowDate`
- `returnDate`
- `status`: `borrowed` or `returned`
- `createdAt`
- `updatedAt`

## Validation

- Email must be valid.
- Password must be at least 6 characters.
- Book title, author, ISBN, and quantity are required.
- Quantity values must be non-negative integers.
- Available quantity cannot exceed total quantity.
- MongoDB ObjectId route parameters are validated before controller logic runs.

## Error Format

All errors use a consistent JSON shape:

```json
{
  "success": false,
  "message": "Book not found."
}
```

Common status codes:

- `200` OK
- `201` Created
- `400` Bad Request
- `401` Unauthorized
- `403` Forbidden
- `404` Not Found
- `409` Conflict
- `500` Internal Server Error

## Postman Testing Checklist

- Register a member.
- Login as member and copy the token.
- Login as librarian and copy the token.
- Add, update, fetch, and delete books as librarian.
- Confirm a member cannot add, update, or delete books.
- Borrow and return books as member.
- Confirm a librarian cannot borrow or return books.
- Confirm duplicate email and duplicate ISBN return conflict errors.
- Confirm invalid IDs return validation errors.

## Deployment

This API can be deployed to Render, Railway, or any Node.js hosting service.

Typical deployment steps:

1. Push the project to GitHub.
2. Create a new web service from the repository.
3. Add `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, and `PORT` if required.
4. Use `npm install` as the build command.
5. Use `npm start` as the start command.

## Submission Notes

For the assignment submission, include:

- GitHub repository link
- Deployed backend URL
- Screen recording link with a 3 to 5 minute walkthrough
