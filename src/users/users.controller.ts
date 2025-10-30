// src/users/users.controller.ts
import { Controller, Post, Get, Patch, Body, UseGuards, Request, UseInterceptors, UploadedFile, Param, ParseFilePipe, MaxFileSizeValidator, FileTypeValidator, BadRequestException } from '@nestjs/common';
import { UsersService } from './users.service';
import { BooksService } from '../books/books.service';
import { CreateUserDto } from './dto/create-user/create-user';
import { UpdateUserDto } from './dto/update-user/update-user';
import { JwtAuthGuard } from '../auth/jwt/jwt.guard';
import { RolesGuard } from '../auth/roles/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly booksService: BooksService,
  ) {}

  @Post('register')
  @UseInterceptors(FileInterceptor('image', {
    storage: diskStorage({
      destination: './uploads/profiles',
      filename: (req, file, cb) => {
        const randomName = Array(32).fill(null).map(() => (Math.round(Math.random() * 16)).toString(16)).join('');
        cb(null, `${Date.now()}-${randomName}${extname(file.originalname)}`);
      },
    }),
    fileFilter: (req, file, cb) => {
      if (!file.mimetype.match(/\/(jpg|jpeg|png|gif)$/)) {
        return cb(new Error('Only image files are allowed!'), false);
      }
      cb(null, true);
    },
  }))
  async register(
    @Body() createUserDto: CreateUserDto,
    @UploadedFile(new ParseFilePipe({
      validators: [new MaxFileSizeValidator({ maxSize: 1024 * 1024 }), new FileTypeValidator({ fileType: /(jpg|jpeg|png|gif)$/ })],
      fileIsRequired: false,
    })) file?: Express.Multer.File,
  ) {
    const imagePath = file ? `uploads/profiles/${file.filename}` : undefined;
    return this.usersService.create(createUserDto, imagePath);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async findAll() {
    return this.usersService.findAll();
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getMe(@CurrentUser() user: any) {
    return this.usersService.findOneById(user.sub);
  }

  @Patch('me/image')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('image', {
    storage: diskStorage({
      destination: './uploads/profiles',
      filename: (req, file, cb) => {
        const randomName = Array(32).fill(null).map(() => (Math.round(Math.random() * 16)).toString(16)).join('');
        cb(null, `${Date.now()}-${randomName}${extname(file.originalname)}`);
      },
    }),
  }))
  async updateImage(
    @CurrentUser() user: any,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) throw new BadRequestException('No image file provided');
    const imagePath = `uploads/profiles/${file.filename}`;
    return this.usersService.updateImage(user.sub, imagePath);
  }

  @Post('me/borrow/:bookId')
  @UseGuards(JwtAuthGuard)
  async borrowBook(@CurrentUser() user: any, @Param('bookId') bookId: string) {
    // Check if book exists and is available
    const book = await this.booksService.findOne(bookId);
    if (!book.available) {
      throw new BadRequestException('This book is not available for borrowing');
    }

    // Borrow the book
    const updatedUser = await this.usersService.borrowBook(user.sub, bookId);
    
    // Mark book as unavailable
    await this.booksService.setAvailability(bookId, false);

    return updatedUser;
  }

  @Patch('me/return/:bookId')
  @UseGuards(JwtAuthGuard)
  async returnBook(@CurrentUser() user: any, @Param('bookId') bookId: string) {
    // Return the book
    const updatedUser = await this.usersService.returnBook(user.sub, bookId);
    
    // Mark book as available
    await this.booksService.setAvailability(bookId, true);

    return updatedUser;
  }
}