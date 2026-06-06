import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { AppController } from './app.controller';
import {
  APP_MESSAGE,
  APP_NAME,
  TextFormatter,
  UppercaseFormatter,
} from './app.providers';
import { AppService } from './app.service';
import { ApiExceptionFilter } from './common/filters/api-exception.filter';
import { ResponseFormatInterceptor } from './common/interceptors/response-format.interceptor';
import { LoggerMiddleware } from './common/middleware/logger.middleware';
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
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseFormatInterceptor,
    },
    {
      provide: APP_FILTER,
      useClass: ApiExceptionFilter,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer
      .apply(LoggerMiddleware)
      .forRoutes({ path: '{*path}', method: RequestMethod.ALL });
  }
}
