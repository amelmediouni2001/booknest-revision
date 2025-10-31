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
import { ApiTags, ApiOperation, ApiResponse, ApiConsumes, ApiBearerAuth, ApiBody } from '@nestjs/swagger';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly booksService: BooksService,
  ) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'User registration data with optional profile image',
    schema: {
      type: 'object',
      properties: {
        username: { type: 'string', example: 'john_doe' },
        email: { type: 'string', example: 'john@example.com' },
        password: { type: 'string', example: 'password123' },
        image: { type: 'string', format: 'binary', description: 'Profile image (optional)' },
      },
      required: ['username', 'email', 'password'],
    },
  })
  @ApiResponse({ status: 201, description: 'User registered successfully' })
  @ApiResponse({ status: 409, description: 'Username or email already exists' })
  @UseInterceptors(FileInterceptor('image', {
    storage: diskStorage({
      destination: './uploads/profiles',
      filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const ext = extname(file.originalname);
        cb(null, `${uniqueSuffix}${ext}`);
      },
    }),
    fileFilter: (req, file, cb) => {
      // Accept only image files
      if (!file.mimetype.match(/\/(jpg|jpeg|png|gif)$/)) {
        return cb(new BadRequestException('Only image files (jpg, jpeg, png, gif) are allowed!'), false);
      }
      cb(null, true);
    },
  }))
  async register(
    @Body() createUserDto: CreateUserDto,
    @UploadedFile(new ParseFilePipe({
      validators: [new MaxFileSizeValidator({ maxSize: 1024 * 1024 })],
      fileIsRequired: false,
    })) file?: Express.Multer.File,
  ) {
    const imagePath = file ? `uploads/profiles/${file.filename}` : undefined;
    return this.usersService.create(createUserDto, imagePath);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth('JWT-auth')  // Shows lock icon in Swagger
  @ApiOperation({ summary: 'Get all users (Admin only)' })
  @ApiResponse({ status: 200, description: 'Returns all users' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  async findAll() {
      return this.usersService.findAll();
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ status: 200, description: 'Returns user profile' })
  async getMe(@CurrentUser() user: any) {
    return this.usersService.findOneById(user.sub);
  }

  @Patch('me/image')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Update profile image' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Profile image file',
    schema: {
      type: 'object',
      properties: {
        image: { type: 'string', format: 'binary' },
      },
      required: ['image'],
    },
  })
  @ApiResponse({ status: 200, description: 'Image updated successfully' })
  @UseInterceptors(FileInterceptor('image', {
    storage: diskStorage({
      destination: './uploads/profiles',
      filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const ext = extname(file.originalname);
        cb(null, `${uniqueSuffix}${ext}`);
      },
    }),
    fileFilter: (req, file, cb) => {
      // Accept only image files
      if (!file.mimetype.match(/\/(jpg|jpeg|png|gif)$/)) {
        return cb(new BadRequestException('Only image files (jpg, jpeg, png, gif) are allowed!'), false);
      }
      cb(null, true);
    },
  }))
  async updateImage(
    @CurrentUser() user: any,
    @UploadedFile(new ParseFilePipe({
      validators: [new MaxFileSizeValidator({ maxSize: 1024 * 1024 })],
      fileIsRequired: true,
    })) file: Express.Multer.File,
  ) {
    const imagePath = `uploads/profiles/${file.filename}`;
    return this.usersService.updateImage(user.sub, imagePath);
  }

  @Post('me/borrow/:bookId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Borrow a book' })
  @ApiResponse({ status: 200, description: 'Book borrowed successfully' })
  @ApiResponse({ status: 400, description: 'Book not available' })
  async borrowBook(@CurrentUser() user: any, @Param('bookId') bookId: string) {
    const book = await this.booksService.findOne(bookId);
    if (!book.available) {
      throw new BadRequestException('This book is not available for borrowing');
    }

    const updatedUser = await this.usersService.borrowBook(user.sub, bookId);
    await this.booksService.setAvailability(bookId, false);

    return updatedUser;
  }

  @Patch('me/return/:bookId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Return a borrowed book' })
  @ApiResponse({ status: 200, description: 'Book returned successfully' })
  @ApiResponse({ status: 400, description: 'Book not borrowed' })
  async returnBook(@CurrentUser() user: any, @Param('bookId') bookId: string) {
    const updatedUser = await this.usersService.returnBook(user.sub, bookId);
    await this.booksService.setAvailability(bookId, true);

        return updatedUser;
  }
}