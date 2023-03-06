import { Request, Response, NextFunction } from 'express';
import { verify } from 'jsonwebtoken';

import tokenConfig from '@config/tokens';

import AppException from '@errors/AppException';

interface TokenPayload {
  iat: number;
  exp: number;
  sub: string;
}

export default function ensureApiAuthenticated(request: Request, response: Response, next: NextFunction): void {
  const authHeader = request.headers.authorization;

  if (!authHeader) {
    throw new AppException('This endpoint is only authorized for authenticated APIs', 401);
  }
  const [, apiToken] = authHeader.split(' ');

  try {
    const decoded = verify(apiToken, tokenConfig.jwt_apiToken.secret!);

    const { sub } = decoded as TokenPayload;

    request.user = {
      apiName: sub,
    };

    return next();
  } catch {
    throw new AppException('Invalid API token', 400);
  }
}
