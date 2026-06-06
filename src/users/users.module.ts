import { Module } from '@nestjs/common';
import { AuthGuard } from '../common/guards/auth.guard';
import { RoleGuard } from '../common/guards/role.guard';
import { CoursesModule } from '../courses/courses.module';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [CoursesModule],
  controllers: [UsersController],
  providers: [UsersService, AuthGuard, RoleGuard],
})
export class UsersModule {}
