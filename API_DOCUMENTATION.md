# BookNest API - Digital Library Management

A complete REST API built with NestJS for managing a digital library. The application handles users, books, and borrowing functionality with JWT authentication and role-based access control.

## Features

### User Management
- User registration with profile image upload
- Password hashing (bcrypt)
- Role-based access (user/admin)
- View user profile with borrow history
- Update profile image

### Book Management
- Add books (admin only)
- List all books
- View book details
- Update books (admin only)
- Delete books (admin only)
- Track book availability

### Borrowing System
- Borrow available books
- Return borrowed books
- Track borrow history with dates
- Automatic availability management

### Authentication & Authorization
- JWT-based authentication
- Login endpoint
- Auth guards (JwtAuthGuard, RolesGuard)
- Custom decorators (@Roles, @CurrentUser)

## Tech Stack

- **Framework**: NestJS
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (Passport)
- **Validation**: class-validator, class-transformer
- **File Upload**: Multer
- **Environment**: dotenv

## Installation

\`\`\`bash
# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret

# Start MongoDB (if running locally)
mongod

# Run the application
npm run start:dev
\`\`\`

## Environment Variables

\`\`\`env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/booknest
JWT_SECRET=your_super_secret_jwt_key
\`\`\`

## API Endpoints

### Authentication

#### Login
\`\`\`
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

Response:
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
\`\`\`

### Users

#### Register User
\`\`\`
POST /users/register
Content-Type: multipart/form-data

Fields:
- username: string (required)
- email: string (required)
- password: string (required, min 6 chars)
- image: file (optional, jpg/jpeg/png/gif, max 1MB)

Response:
{
  "_id": "...",
  "username": "john_doe",
  "email": "john@example.com",
  "role": "user",
  "image": "uploads/profiles/1234567890-abc.jpg",
  "borrows": []
}
\`\`\`

#### Get All Users (Admin only)
\`\`\`
GET /users
Authorization: Bearer <token>

Response: Array of users
\`\`\`

#### Get Current User Profile
\`\`\`
GET /users/me
Authorization: Bearer <token>

Response:
{
  "_id": "...",
  "username": "john_doe",
  "email": "john@example.com",
  "role": "user",
  "image": "uploads/profiles/...",
  "borrows": [
    {
      "bookId": "...",
      "borrowDate": "2025-01-15T10:00:00.000Z",
      "returnDate": null
    }
  ]
}
\`\`\`

#### Update Profile Image
\`\`\`
PATCH /users/me/image
Authorization: Bearer <token>
Content-Type: multipart/form-data

Fields:
- image: file (required, jpg/jpeg/png/gif)
\`\`\`

#### Borrow Book
\`\`\`
POST /users/me/borrow/:bookId
Authorization: Bearer <token>

Response: Updated user with new borrow record
\`\`\`

#### Return Book
\`\`\`
PATCH /users/me/return/:bookId
Authorization: Bearer <token>

Response: Updated user with returnDate set
\`\`\`

### Books

#### Create Book (Admin only)
\`\`\`
POST /books
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "The Great Gatsby",
  "author": "F. Scott Fitzgerald"
}

Response:
{
  "_id": "...",
  "title": "The Great Gatsby",
  "author": "F. Scott Fitzgerald",
  "available": true,
  "createdAt": "2025-01-15T10:00:00.000Z"
}
\`\`\`

#### Get All Books
\`\`\`
GET /books

Response: Array of books
\`\`\`

#### Get Book by ID
\`\`\`
GET /books/:id

Response: Single book object
\`\`\`

#### Update Book (Admin only)
\`\`\`
PATCH /books/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Updated Title",
  "author": "Updated Author",
  "available": false
}

Response: Updated book object
\`\`\`

#### Delete Book (Admin only)
\`\`\`
DELETE /books/:id
Authorization: Bearer <token>

Response: 200 OK
\`\`\`

## Project Structure

\`\`\`
src/
├── auth/
│   ├── decorators/
│   │   └── current-user.decorator.ts
│   ├── jwt/
│   │   └── jwt.guard.ts
│   ├── jwt-payload/
│   │   └── jwt-payload.ts
│   ├── login.dto/
│   │   └── login.dto.ts
│   ├── roles/
│   │   └── roles.guard.ts
│   ├── auth.controller.ts
│   ├── auth.module.ts
│   ├── auth.service.ts
│   ├── jwt.strategy.ts
│   └── roles.decorator.ts
├── books/
│   ├── dto/
│   │   ├── create-book.dto.ts
│   │   └── update-book.dto.ts
│   ├── book.schema.ts
│   ├── books.controller.ts
│   ├── books.module.ts
│   └── books.service.ts
├── users/
│   ├── dto/
│   │   ├── create-user/
│   │   │   └── create-user.ts
│   │   └── update-user/
│   │       └── update-user.ts
│   ├── schemas/
│   │   └── user.schema.ts
│   ├── users.controller.ts
│   ├── users.module.ts
│   └── users.service.ts
├── app.module.ts
└── main.ts
\`\`\`

## Data Models

### User Schema
\`\`\`typescript
{
  username: string (unique, required)
  email: string (unique, required)
  password: string (hashed, required)
  role: 'user' | 'admin' (default: 'user')
  image: string (optional)
  borrows: [
    {
      bookId: string
      borrowDate: Date
      returnDate: Date (optional)
    }
  ]
  timestamps: true
}
\`\`\`

### Book Schema
\`\`\`typescript
{
  title: string (required)
  author: string (required)
  available: boolean (default: true)
  timestamps: true
}
\`\`\`

## Authentication Flow

1. User registers via `/users/register`
2. User logs in via `/auth/login` and receives JWT token
3. User includes token in Authorization header: `Bearer <token>`
4. Guards validate token and check user roles
5. Protected routes are accessible based on role

## Role-Based Access

- **Public**: Registration, Login, View books
- **Authenticated Users**: View profile, Borrow/Return books, Update profile image
- **Admin Only**: Create/Update/Delete books, View all users

## Error Handling

The API returns appropriate HTTP status codes:
- `200 OK`: Successful request
- `201 Created`: Resource created
- `400 Bad Request`: Invalid input
- `401 Unauthorized`: Missing or invalid token
- `403 Forbidden`: Insufficient permissions
- `404 Not Found`: Resource not found
- `409 Conflict`: Duplicate resource (username/email)

## Testing

\`\`\`bash
# Unit tests
npm run test

# e2e tests
npm run test:e2e

# Test coverage
npm run test:cov
\`\`\`

## Development

\`\`\`bash
# Watch mode
npm run start:dev

# Production mode
npm run start:prod
\`\`\`

## License

MIT
