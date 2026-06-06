import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  StreamableFile,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { createReadStream, rmSync } from 'node:fs';
import { Role } from '../common/auth/authenticated-request';
import { Roles } from '../common/decorators/roles.decorator';
import { SkipResponseFormat } from '../common/decorators/skip-response-format.decorator';
import { AuthGuard } from '../common/guards/auth.guard';
import { RoleGuard } from '../common/guards/role.guard';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { userImageMulterOptions } from './user-image.storage';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Post(':id/image')
  @Roles(Role.User, Role.Admin)
  @UseGuards(AuthGuard, RoleGuard)
  @UseInterceptors(FileInterceptor('image', userImageMulterOptions))
  uploadImage(
    @Param('id') idValue: string,
    @UploadedFile() image?: Express.Multer.File,
  ) {
    if (!image) {
      throw new BadRequestException(
        'An image is required in the "image" field',
      );
    }

    try {
      const id = Number(idValue);

      if (!Number.isInteger(id) || id < 1) {
        throw new BadRequestException('User id must be a positive integer');
      }

      return this.usersService.setImage(id, image);
    } catch (error) {
      rmSync(image.path, { force: true });
      throw error;
    }
  }

  @Get(':id/image')
  @SkipResponseFormat()
  getImage(@Param('id', ParseIntPipe) id: number): StreamableFile {
    const image = this.usersService.getImage(id);

    return new StreamableFile(createReadStream(image.path), {
      type: image.mimeType,
      length: image.size,
    });
  }

  @Get(':id')
  @SkipResponseFormat()
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.findOneWithCourses(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.remove(id);
  }
}
