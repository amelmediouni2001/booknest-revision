// src/auth/auth.service.ts
import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../users/schemas/user.schema';
import * as bcrypt from 'bcrypt';
import { JwtPayload } from './jwt-payload/jwt-payload';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    @InjectModel(User.name) private userModel: Model<UserDocument>
  ) {}

  async validateUser(email: string, password: string): Promise<JwtPayload | null> {
    // Need to fetch user WITH password for validation
    const user = await this.userModel.findOne({ email });
    if (user && await bcrypt.compare(password, user.password)) {
      return {
        username: user.username,
        email: user.email,
        sub: (user as any)._id.toString(),
        role: user.role,
      };
    }
    return null;
  }
}