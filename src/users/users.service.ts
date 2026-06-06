import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { existsSync, rmSync } from 'node:fs';
import { CoursesService } from '../courses/courses.service';
import { Course } from '../courses/entities/course.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';

export type UserWithCourses = Omit<User, 'courses'> & {
  courses: Course[];
};

export interface StoredUserImage {
  path: string;
  mimeType: string;
  originalName: string;
  size: number;
}

@Injectable()
export class UsersService {
  private readonly users: Record<number, User> = {};
  private readonly userImages: Record<number, StoredUserImage> = {};
  private nextId = 1;

  constructor(private readonly coursesService: CoursesService) {}

  create(createUserDto: CreateUserDto): User {
    const email = createUserDto.email.toLowerCase();
    this.ensureUniqueEmail(email);

    const user: User = {
      id: this.nextId++,
      ...createUserDto,
      email,
      courses: createUserDto.courses ?? [],
      imageUrl: null,
    };

    this.users[user.id] = user;
    return user;
  }

  findAll(): User[] {
    return Object.values(this.users);
  }

  findOne(id: number): User {
    const user = this.users[id];

    if (!user) {
      throw new NotFoundException(`User ${id} not found`);
    }

    return user;
  }

  findOneWithCourses(id: number): UserWithCourses {
    const user = this.findOne(id);

    return {
      ...user,
      courses: user.courses.map((courseId) =>
        this.coursesService.findOne(courseId),
      ),
    };
  }

  update(id: number, updateUserDto: UpdateUserDto): User {
    const user = this.findOne(id);
    const email = updateUserDto.email?.toLowerCase();

    if (email) {
      this.ensureUniqueEmail(email, id);
    }

    this.users[id] = {
      ...user,
      ...updateUserDto,
      email: email ?? user.email,
    };

    return this.users[id];
  }

  remove(id: number): User {
    const user = this.findOne(id);
    this.removeImageFile(this.userImages[id]);

    delete this.userImages[id];
    delete this.users[id];
    return user;
  }

  setImage(id: number, file: Express.Multer.File): User {
    const user = this.findOne(id);
    const previousImage = this.userImages[id];

    this.userImages[id] = {
      path: file.path,
      mimeType: file.mimetype,
      originalName: file.originalname,
      size: file.size,
    };
    user.imageUrl = `/users/${id}/image`;

    this.removeImageFile(previousImage);
    return user;
  }

  getImage(id: number): StoredUserImage {
    this.findOne(id);
    const image = this.userImages[id];

    if (!image || !existsSync(image.path)) {
      throw new NotFoundException(`Image for user ${id} not found`);
    }

    return image;
  }

  private ensureUniqueEmail(email: string, currentUserId?: number): void {
    const emailExists = Object.values(this.users).some(
      (user) => user.email === email && user.id !== currentUserId,
    );

    if (emailExists) {
      throw new ConflictException(`Email ${email} is already in use`);
    }
  }

  private removeImageFile(image?: StoredUserImage): void {
    if (image?.path) {
      rmSync(image.path, { force: true });
    }
  }
}
