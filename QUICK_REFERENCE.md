# BookNest API - Quick Reference

## 🚀 Start Application
```bash
npm run start:dev
```
Server runs on: `http://localhost:3000`

---

## 📋 Quick Test URLs

### Authentication
```
POST   http://localhost:3000/auth/login
```

### Users
```
POST   http://localhost:3000/users/register
GET    http://localhost:3000/users              (Admin only)
GET    http://localhost:3000/users/me           (Authenticated)
PATCH  http://localhost:3000/users/me/image     (Authenticated)
POST   http://localhost:3000/users/me/borrow/:bookId
PATCH  http://localhost:3000/users/me/return/:bookId
```

### Books
```
POST   http://localhost:3000/books              (Admin only)
GET    http://localhost:3000/books              (Public)
GET    http://localhost:3000/books/:id          (Public)
PATCH  http://localhost:3000/books/:id          (Admin only)
DELETE http://localhost:3000/books/:id          (Admin only)
```

---

## 🔑 Authorization Header Format
```
Authorization: Bearer YOUR_TOKEN_HERE
```

---

## 📦 Import to Postman

1. Open Postman
2. Click **Import**
3. Select file: `BookNest_Postman_Collection.json`
4. Done! All requests are ready to use

---

## 🎯 Testing Flow

1. **Register User** → POST `/users/register`
2. **Login** → POST `/auth/login` → Copy token
3. **Create Book (Admin)** → POST `/books` → Copy book ID
4. **Get All Books** → GET `/books`
5. **Borrow Book** → POST `/users/me/borrow/:bookId`
6. **Check Profile** → GET `/users/me` (see borrows array)
7. **Return Book** → PATCH `/users/me/return/:bookId`

---

## 📝 Sample Data

### Register User
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "password123"
}
```

### Login
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

### Create Book
```json
{
  "title": "The Great Gatsby",
  "author": "F. Scott Fitzgerald"
}
```

---

## ⚠️ Remember

- **User tokens** for regular operations
- **Admin tokens** for book management and user lists
- Manually set role to 'admin' in MongoDB for admin user
- Books become unavailable when borrowed
- Books become available when returned

---

## 🐛 Troubleshooting

**Port 3000 in use?**
```bash
taskkill //PID <PID> //F
```

**MongoDB not running?**
```bash
mongod
```

**Token expired?**
- Login again (tokens valid for 24h)

---

## 📚 Full Documentation

- **Detailed Guide**: `POSTMAN_TESTING_GUIDE.md`
- **API Docs**: `API_DOCUMENTATION.md`
- **Postman Collection**: `BookNest_Postman_Collection.json`
