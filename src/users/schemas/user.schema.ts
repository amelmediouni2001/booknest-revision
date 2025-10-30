// src/users/schemas/user.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true })
  username: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  password: string; // Will be hashed in service

  @Prop({ enum: ['user', 'admin'], default: 'user' })
  role: string;

  @Prop()
  image?: string; // Local path, e.g., 'uploads/profile.jpg'

  @Prop({ type: [{ bookId: { type: String }, borrowDate: { type: Date, default: Date.now }, returnDate: Date }] })
  borrows: { bookId: string; borrowDate: Date; returnDate?: Date }[];
}

export const UserSchema = SchemaFactory.createForClass(User);