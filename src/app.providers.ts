export const APP_NAME = 'APP_NAME';
export const APP_MESSAGE = 'APP_MESSAGE';

export abstract class TextFormatter {
  abstract format(text: string): string;
}

export class UppercaseFormatter extends TextFormatter {
  format(text: string): string {
    return text.toUpperCase();
  }
}
