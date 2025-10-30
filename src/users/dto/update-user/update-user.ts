// src/users/update-user.dto.ts (for image update, minimal)
import { IsOptional, IsString } from 'class-validator';

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  image?: string;
}