import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { Course } from './entities/course.entity';

@Injectable()
export class CoursesService {
  private readonly courses: Record<number, Course> = {};
  private nextId = 1;

  create(createCourseDto: CreateCourseDto): Course {
    const course: Course = {
      id: this.nextId++,
      ...createCourseDto,
      students: createCourseDto.students ?? [],
    };

    this.courses[course.id] = course;
    return course;
  }

  findAll(): Course[] {
    return Object.values(this.courses);
  }

  findOne(id: number): Course {
    const course = this.courses[id];

    if (!course) {
      throw new NotFoundException(`Course ${id} not found`);
    }

    return course;
  }

  update(id: number, updateCourseDto: UpdateCourseDto): Course {
    const course = this.findOne(id);

    this.courses[id] = {
      ...course,
      ...updateCourseDto,
    };

    return this.courses[id];
  }

  remove(id: number): Course {
    const course = this.findOne(id);
    delete this.courses[id];
    return course;
  }
}
