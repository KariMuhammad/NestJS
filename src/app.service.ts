import { Inject, Injectable } from '@nestjs/common';
import { APP_MESSAGE, APP_NAME } from './app.providers';

@Injectable()
export class AppService {
  constructor(
    @Inject(APP_NAME) private readonly appName: string,
    @Inject(APP_MESSAGE) private readonly appMessage: string,
  ) {}

  getInfo() {
    return {
      name: this.appName,
      message: this.appMessage,
      port: 4000,
      storage: 'in-memory Object',
    };
  }
}
