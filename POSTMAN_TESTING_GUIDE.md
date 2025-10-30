# BookNest API - Postman Testing Guide

## Base URL
```
http://localhost:3000
```

## Testing Flow

### 1. Register a Regular User

**Endpoint:** `POST http://localhost:3000/users/register`

**Headers:**
```
Content-Type: multipart/form-data
```

**Body (form-data):**
```
username: john_doe
email: john@example.com
password: password123
image: [select a file - optional]
```

**Expected Response (201 Created):**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "username": "john_doe",
  "email": "john@example.com",
  "role": "user",
  "image": "uploads/profiles/1234567890-abc123.jpg",
  "borrows": [],
  "createdAt": "2025-10-30T00:00:00.000Z",
  "updatedAt": "2025-10-30T00:00:00.000Z"
}
```

---

### 2. Register an Admin User

**Endpoint:** `POST http://localhost:3000/users/register`

**Body (form-data):**
```
username: admin
email: admin@example.com
password: admin123
```

**Then manually update in MongoDB to set role as 'admin':**
```javascript
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "admin" } }
)
```

---

### 3. Login as Regular User

**Endpoint:** `POST http://localhost:3000/auth/login`

**Headers:**
```
Content-Type: application/json
```

**Body (raw JSON):**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Expected Response (200 OK):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VybmFtZSI6ImpvaG5fZG9lIiwiZW1haWwiOiJqb2huQGV4YW1wbGUuY29tIiwic3ViIjoiNTA3ZjFmNzdiY2Y4NmNkNzk5NDM5MDExIiwicm9sZSI6InVzZXIiLCJpYXQiOjE2OTg2MjQwMDAsImV4cCI6MTY5ODcxMDQwMH0.xyz..."
}
```

**⚠️ IMPORTANT:** Copy the `access_token` value. You'll need it for authenticated requests!

---

### 4. Login as Admin

**Endpoint:** `POST http://localhost:3000/auth/login`

**Body (raw JSON):**
```json
{
  "email": "admin@example.com",
  "password": "admin123"
}
```

**Copy the admin's access_token for admin operations.**

---

## Book Management (Admin Only)

### 5. Create a Book (Admin)

**Endpoint:** `POST http://localhost:3000/books`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer YOUR_ADMIN_TOKEN_HERE
```

**Body (raw JSON):**
```json
{
  "title": "The Great Gatsby",
  "author": "F. Scott Fitzgerald"
}
```

**Expected Response (201 Created):**
```json
{
  "_id": "507f1f77bcf86cd799439022",
  "title": "The Great Gatsby",
  "author": "F. Scott Fitzgerald",
  "available": true,
  "createdAt": "2025-10-30T00:00:00.000Z",
  "updatedAt": "2025-10-30T00:00:00.000Z"
}
```

**Create more books:**

```json
{
  "title": "1984",
  "author": "George Orwell"
}
```

```json
{
  "title": "To Kill a Mockingbird",
  "author": "Harper Lee"
}
```

```json
{
  "title": "Pride and Prejudice",
  "author": "Jane Austen"
}
```

---

### 6. Get All Books (Public)

**Endpoint:** `GET http://localhost:3000/books`

**Headers:** None required

**Expected Response (200 OK):**
```json
[
  {
    "_id": "507f1f77bcf86cd799439022",
    "title": "The Great Gatsby",
    "author": "F. Scott Fitzgerald",
    "available": true,
    "createdAt": "2025-10-30T00:00:00.000Z",
    "updatedAt": "2025-10-30T00:00:00.000Z"
  },
  {
    "_id": "507f1f77bcf86cd799439023",
    "title": "1984",
    "author": "George Orwell",
    "available": true,
    "createdAt": "2025-10-30T00:00:00.000Z",
    "updatedAt": "2025-10-30T00:00:00.000Z"
  }
]
```

---

### 7. Get Book by ID (Public)

**Endpoint:** `GET http://localhost:3000/books/507f1f77bcf86cd799439022`

Replace with actual book ID from step 5.

**Expected Response (200 OK):**
```json
{
  "_id": "507f1f77bcf86cd799439022",
  "title": "The Great Gatsby",
  "author": "F. Scott Fitzgerald",
  "available": true,
  "createdAt": "2025-10-30T00:00:00.000Z",
  "updatedAt": "2025-10-30T00:00:00.000Z"
}
```

---

### 8. Update a Book (Admin)

**Endpoint:** `PATCH http://localhost:3000/books/507f1f77bcf86cd799439022`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer YOUR_ADMIN_TOKEN_HERE
```

**Body (raw JSON):**
```json
{
  "title": "The Great Gatsby - Special Edition",
  "available": true
}
```

**Expected Response (200 OK):**
```json
{
  "_id": "507f1f77bcf86cd799439022",
  "title": "The Great Gatsby - Special Edition",
  "author": "F. Scott Fitzgerald",
  "available": true,
  "createdAt": "2025-10-30T00:00:00.000Z",
  "updatedAt": "2025-10-30T00:05:00.000Z"
}
```

---

### 9. Delete a Book (Admin)

**Endpoint:** `DELETE http://localhost:3000/books/507f1f77bcf86cd799439022`

**Headers:**
```
Authorization: Bearer YOUR_ADMIN_TOKEN_HERE
```

**Expected Response (200 OK)**

---

## User Operations

### 10. Get Current User Profile

**Endpoint:** `GET http://localhost:3000/users/me`

**Headers:**
```
Authorization: Bearer YOUR_USER_TOKEN_HERE
```

**Expected Response (200 OK):**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "username": "john_doe",
  "email": "john@example.com",
  "role": "user",
  "image": "uploads/profiles/1234567890-abc123.jpg",
  "borrows": [],
  "createdAt": "2025-10-30T00:00:00.000Z",
  "updatedAt": "2025-10-30T00:00:00.000Z"
}
```

---

### 11. Update Profile Image

**Endpoint:** `PATCH http://localhost:3000/users/me/image`

**Headers:**
```
Content-Type: multipart/form-data
Authorization: Bearer YOUR_USER_TOKEN_HERE
```

**Body (form-data):**
```
image: [select a new image file]
```

**Expected Response (200 OK):**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "username": "john_doe",
  "email": "john@example.com",
  "role": "user",
  "image": "uploads/profiles/9876543210-xyz789.jpg",
  "borrows": []
}
```

---

### 12. Get All Users (Admin Only)

**Endpoint:** `GET http://localhost:3000/users`

**Headers:**
```
Authorization: Bearer YOUR_ADMIN_TOKEN_HERE
```

**Expected Response (200 OK):**
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "username": "john_doe",
    "email": "john@example.com",
    "role": "user",
    "image": "uploads/profiles/1234567890-abc123.jpg",
    "borrows": []
  },
  {
    "_id": "507f1f77bcf86cd799439012",
    "username": "admin",
    "email": "admin@example.com",
    "role": "admin",
    "borrows": []
  }
]
```

---

## Borrowing Operations

### 13. Borrow a Book

**Endpoint:** `POST http://localhost:3000/users/me/borrow/507f1f77bcf86cd799439022`

Replace with actual book ID.

**Headers:**
```
Authorization: Bearer YOUR_USER_TOKEN_HERE
```

**Expected Response (200 OK):**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "username": "john_doe",
  "email": "john@example.com",
  "role": "user",
  "image": "uploads/profiles/1234567890-abc123.jpg",
  "borrows": [
    {
      "bookId": "507f1f77bcf86cd799439022",
      "borrowDate": "2025-10-30T00:10:00.000Z",
      "_id": "507f1f77bcf86cd799439033"
    }
  ]
}
```

**Note:** The book's `available` status will automatically change to `false`.

---

### 14. Verify Book is Unavailable

**Endpoint:** `GET http://localhost:3000/books/507f1f77bcf86cd799439022`

**Expected Response:**
```json
{
  "_id": "507f1f77bcf86cd799439022",
  "title": "The Great Gatsby",
  "author": "F. Scott Fitzgerald",
  "available": false,
  "createdAt": "2025-10-30T00:00:00.000Z",
  "updatedAt": "2025-10-30T00:10:00.000Z"
}
```

---

### 15. Try to Borrow Same Book Again (Should Fail)

**Endpoint:** `POST http://localhost:3000/users/me/borrow/507f1f77bcf86cd799439022`

**Headers:**
```
Authorization: Bearer YOUR_USER_TOKEN_HERE
```

**Expected Response (400 Bad Request):**
```json
{
  "statusCode": 400,
  "message": "This book is not available for borrowing",
  "error": "Bad Request"
}
```

---

### 16. Return a Book

**Endpoint:** `PATCH http://localhost:3000/users/me/return/507f1f77bcf86cd799439022`

Replace with actual book ID.

**Headers:**
```
Authorization: Bearer YOUR_USER_TOKEN_HERE
```

**Expected Response (200 OK):**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "username": "john_doe",
  "email": "john@example.com",
  "role": "user",
  "image": "uploads/profiles/1234567890-abc123.jpg",
  "borrows": [
    {
      "bookId": "507f1f77bcf86cd799439022",
      "borrowDate": "2025-10-30T00:10:00.000Z",
      "returnDate": "2025-10-30T00:20:00.000Z",
      "_id": "507f1f77bcf86cd799439033"
    }
  ]
}
```

**Note:** The book's `available` status will automatically change back to `true`.

---

### 17. Verify Book is Available Again

**Endpoint:** `GET http://localhost:3000/books/507f1f77bcf86cd799439022`

**Expected Response:**
```json
{
  "_id": "507f1f77bcf86cd799439022",
  "title": "The Great Gatsby",
  "author": "F. Scott Fitzgerald",
  "available": true,
  "createdAt": "2025-10-30T00:00:00.000Z",
  "updatedAt": "2025-10-30T00:20:00.000Z"
}
```

---

## Error Scenarios to Test

### 18. Unauthorized Access (No Token)

**Endpoint:** `GET http://localhost:3000/users/me`

**Headers:** None

**Expected Response (401 Unauthorized):**
```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

---

### 19. Forbidden Access (User tries Admin route)

**Endpoint:** `POST http://localhost:3000/books`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer YOUR_USER_TOKEN_HERE (not admin)
```

**Body:**
```json
{
  "title": "Test Book",
  "author": "Test Author"
}
```

**Expected Response (403 Forbidden):**
```json
{
  "statusCode": 403,
  "message": "Forbidden resource",
  "error": "Forbidden"
}
```

---

### 20. Validation Error

**Endpoint:** `POST http://localhost:3000/users/register`

**Body (form-data):**
```
username: test
email: invalid-email
password: 123
```

**Expected Response (400 Bad Request):**
```json
{
  "statusCode": 400,
  "message": [
    "email must be an email",
    "password must be longer than or equal to 6 characters"
  ],
  "error": "Bad Request"
}
```

---

### 21. Duplicate User Registration

**Endpoint:** `POST http://localhost:3000/users/register`

**Body (form-data):**
```
username: john_doe
email: john@example.com
password: password123
```

**Expected Response (409 Conflict):**
```json
{
  "statusCode": 409,
  "message": "Username or email already exists",
  "error": "Conflict"
}
```

---

### 22. Book Not Found

**Endpoint:** `GET http://localhost:3000/books/000000000000000000000000`

**Expected Response (404 Not Found):**
```json
{
  "statusCode": 404,
  "message": "Book with ID 000000000000000000000000 not found",
  "error": "Not Found"
}
```

---

## Postman Collection Setup

### Environment Variables

Create a Postman Environment with these variables:

```
base_url: http://localhost:3000
user_token: (paste token after login)
admin_token: (paste admin token after login)
book_id: (paste book ID after creating a book)
```

### Quick Import Collection (JSON)

You can create a Postman collection with this structure:

```json
{
  "info": {
    "name": "BookNest API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "variable": [
    {
      "key": "base_url",
      "value": "http://localhost:3000"
    }
  ]
}
```

---

## Testing Checklist

- [ ] Register regular user
- [ ] Register admin user (manually set role in DB)
- [ ] Login as user and get token
- [ ] Login as admin and get token
- [ ] Create books (admin)
- [ ] Get all books (public)
- [ ] Get book by ID (public)
- [ ] Update book (admin)
- [ ] Delete book (admin)
- [ ] Get current user profile
- [ ] Update profile image
- [ ] Get all users (admin only)
- [ ] Borrow a book
- [ ] Verify book becomes unavailable
- [ ] Try to borrow unavailable book (should fail)
- [ ] Try to borrow same book twice (should fail)
- [ ] Return a book
- [ ] Verify book becomes available again
- [ ] Test unauthorized access
- [ ] Test forbidden access (user trying admin route)
- [ ] Test validation errors
- [ ] Test duplicate registration

---

## Tips

1. **Save Tokens**: After logging in, copy the access_token and store it in Postman environment variables
2. **Use Environment Variables**: Use `{{base_url}}` and `{{user_token}}` in your requests
3. **Check MongoDB**: Use MongoDB Compass or CLI to verify data changes
4. **File Uploads**: For image uploads, select "form-data" in Body and choose "File" type for the image field
5. **Test Order**: Follow the testing flow in order as some tests depend on previous ones

---

## Common Issues

**Issue:** 401 Unauthorized
- **Solution:** Make sure you included the Authorization header with "Bearer YOUR_TOKEN"

**Issue:** 403 Forbidden
- **Solution:** Check if your user has the correct role (admin vs user)

**Issue:** Book already borrowed
- **Solution:** Return the book first or use a different book ID

**Issue:** Invalid token
- **Solution:** Login again to get a fresh token (tokens expire after 24 hours)

---

Happy Testing! 🚀
