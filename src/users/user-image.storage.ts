import { UnsupportedMediaTypeException } from '@nestjs/common';
import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { mkdirSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { diskStorage } from 'multer';

export const USER_IMAGES_DIRECTORY = resolve(process.cwd(), 'uploads', 'users');

mkdirSync(USER_IMAGES_DIRECTORY, { recursive: true });

export const userImageMulterOptions: MulterOptions = {
  storage: diskStorage({
    destination: USER_IMAGES_DIRECTORY,
    filename: (_request, file, callback) => {
      const extension = extname(file.originalname).toLowerCase();
      const safeExtension = /^\.[a-z0-9]+$/.test(extension) ? extension : '';

      callback(null, `${randomUUID()}${safeExtension}`);
    },
  }),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (_request, file, callback) => {
    if (!file.mimetype.startsWith('image/')) {
      callback(
        new UnsupportedMediaTypeException('Only image files are allowed'),
        false,
      );
      return;
    }

    callback(null, true);
  },
};
