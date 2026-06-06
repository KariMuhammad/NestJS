import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import {
  APP_MESSAGE,
  APP_NAME,
  TextFormatter,
  UppercaseFormatter,
} from './app.providers';
import { AppService } from './app.service';
import { CoursesModule } from './courses/courses.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [UsersModule, CoursesModule],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_NAME,
      useValue: 'Users and Courses API',
    },
    {
      provide: TextFormatter,
      useClass: UppercaseFormatter,
    },
    {
      provide: APP_MESSAGE,
      useFactory: (appName: string, formatter: TextFormatter) =>
        formatter.format(`${appName} is running`),
      inject: [APP_NAME, TextFormatter],
    },
  ],
})
export class AppModule {}
