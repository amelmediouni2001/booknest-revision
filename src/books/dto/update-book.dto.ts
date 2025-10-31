// src/books/dto/update-book.dto.ts
import { PartialType } from '@nestjs/swagger';
import { CreateBookDto } from './create-book.dto';
import { IsBoolean, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateBookDto extends PartialType(CreateBookDto) {
  @ApiProperty({
    description: 'Book availability status',
    example: true,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  available?: boolean;
}
