import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';

interface ErrorResponse {
  error: unknown;
  errorCode: number;
  timeExecution: string;
  stack: string;
}

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const errorCode =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const body: ErrorResponse = {
      error: this.getErrorMessage(exception),
      errorCode,
      timeExecution: new Date().toISOString(),
      stack:
        exception instanceof Error
          ? (exception.stack ?? exception.message)
          : (new Error(String(exception)).stack ?? String(exception)),
    };

    response.status(errorCode).json(body);
  }

  private getErrorMessage(exception: unknown): unknown {
    if (!(exception instanceof HttpException)) {
      return exception instanceof Error
        ? exception.message
        : 'Internal server error';
    }

    const exceptionResponse = exception.getResponse();

    if (typeof exceptionResponse === 'string') {
      return exceptionResponse;
    }

    if (
      typeof exceptionResponse === 'object' &&
      exceptionResponse !== null &&
      'message' in exceptionResponse
    ) {
      return exceptionResponse.message;
    }

    return exception.message;
  }
}
