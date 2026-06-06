import { Request } from 'express';

export enum Role {
  Admin = 'admin',
  User = 'user',
}

export interface AuthenticatedUser {
  token: string;
  roles: string[];
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}
