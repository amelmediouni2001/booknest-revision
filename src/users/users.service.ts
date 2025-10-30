// src/users/users.service.ts
import { Injectable, ConflictException, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user/create-user';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async create(createUserDto: CreateUserDto, imagePath?: string): Promise<User> {
    const { username, email, password } = createUserDto;
    const existingUser = await this.userModel.findOne({ $or: [{ username }, { email }] });
    if (existingUser) {
      throw new ConflictException('Username or email already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const createdUser = new this.userModel({
      username,
      email,
      password: hashedPassword,
      image: imagePath || null,
    });
    return createdUser.save();
  }

  async findAll(): Promise<User[]> {
    return this.userModel.find().select('-password');  // Exclude password
  }

  async findOneById(id: string): Promise<User> {
    const user = await this.userModel.findById(id).select('-password');
    if (!user) throw new BadRequestException('User not found');
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userModel.findOne({ email }).select('-password');
  }

  async updateImage(userId: string, imagePath: string): Promise<User | null> {
    return this.userModel.findByIdAndUpdate(userId, { image: imagePath }, { new: true }).select('-password');
  }

  async borrowBook(userId: string, bookId: string): Promise<User> {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if book is already borrowed
    const alreadyBorrowed = user.borrows?.some(
      (borrow) => borrow.bookId === bookId && !borrow.returnDate
    );
    if (alreadyBorrowed) {
      throw new BadRequestException('You have already borrowed this book');
    }

    // Add new borrow
    if (!user.borrows) {
      user.borrows = [];
    }
    user.borrows.push({
      bookId,
      borrowDate: new Date(),
    });

    await user.save();
    return this.findOneById(userId);
  }

  async returnBook(userId: string, bookId: string): Promise<User> {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const borrow = user.borrows?.find(
      (b) => b.bookId === bookId && !b.returnDate
    );
    if (!borrow) {
      throw new BadRequestException('You have not borrowed this book or it has already been returned');
    }

    borrow.returnDate = new Date();
    await user.save();
    return this.findOneById(userId);
  }
}