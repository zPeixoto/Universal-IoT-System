import { Request, Response, NextFunction } from 'express';
import { verify } from 'jsonwebtoken';

import tokenConfig from '@config/tokens';

import AppException from '@errors/AppException';

interface TokenPayload {
  iat: number;
  exp: number;
  sub: string;
}

export default function ensureUserAuthenticated(request: Request, response: Response, next: NextFunction): void {
  const authHeader = request.headers.authorization;

  if (!authHeader) {
    throw new AppException('This endpoint is only authorized for authenticated users', 401);
  }

  const [, userToken] = authHeader.split(' ');

  try {
    const decoded = verify(userToken, tokenConfig.jwt_userToken.secret!);

    const { sub } = decoded as TokenPayload;

    request.user = {
      id: sub,
    };

    return next();
  } catch {
    throw new AppException('Invalid user token', 400);
  }
}
