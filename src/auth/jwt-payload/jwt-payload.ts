// src/auth/jwt-payload.ts
export class JwtPayload {
  username: string;
  email: string;
  sub: string;  // User ID
  role: string;
}