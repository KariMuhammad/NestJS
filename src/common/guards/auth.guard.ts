import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthenticatedRequest } from '../auth/authenticated-request';

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authorization = request.headers.authorization;
    const [scheme, token] = authorization?.trim().split(/\s+/) ?? [];

    console.log('Schema', scheme, 'Token', token);

    if (scheme?.toLowerCase() !== 'bearer' || !token) {
      throw new UnauthorizedException('A bearer token is required');
    }

    const expectedToken = process.env.AUTH_TOKEN || 'user-token';

    if (expectedToken && token !== expectedToken) {
      throw new UnauthorizedException('Invalid bearer token');
    }

    const roleHeader = request.headers['x-user-role'];
    const roleValue = Array.isArray(roleHeader) ? roleHeader[0] : roleHeader;

    request.user = {
      token,
      roles:
        roleValue
          ?.split(',')
          .map((role) => role.trim().toLowerCase())
          .filter(Boolean) ?? [],
    };

    return true;
  }
}
