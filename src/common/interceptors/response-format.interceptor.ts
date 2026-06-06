import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Response } from 'express';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { SKIP_RESPONSE_FORMAT } from '../decorators/skip-response-format.decorator';

export interface ApiResponse<T> {
  message: T;
  responseCode: number;
  timeExecution: string;
  duration: number;
}

@Injectable()
export class ResponseFormatInterceptor<T> implements NestInterceptor<
  T,
  T | ApiResponse<T>
> {
  constructor(private readonly reflector: Reflector) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<T | ApiResponse<T>> {
    const skipFormatting = this.reflector.getAllAndOverride<boolean>(
      SKIP_RESPONSE_FORMAT,
      [context.getHandler(), context.getClass()],
    );

    if (skipFormatting) {
      return next.handle();
    }

    const startedAt = performance.now();
    const response = context.switchToHttp().getResponse<Response>();

    return next.handle().pipe(
      map((message) => ({
        message,
        responseCode: response.statusCode,
        timeExecution: new Date().toISOString(),
        duration: Number((performance.now() - startedAt).toFixed(2)),
      })),
    );
  }
}
