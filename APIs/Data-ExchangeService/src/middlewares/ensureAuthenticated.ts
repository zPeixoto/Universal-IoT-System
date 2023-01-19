import { verify } from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

import tokenConfig from '@config/tokens';
import AppExcepiton from '@errors/AppException'

interface TokenPayload {
  iat: number;
  exp: number;
  sub: string;
}

export default function ensureAuthenticated(request: Request, response: Response, next: NextFunction,): void {
  const authHeader = request.headers.authorization;

  if (!authHeader) {
    throw new AppExcepiton('This endpoint is only authorized for authenticated users', 401);
  }

  const [, token] = authHeader.split(' ');

  try {
    const decoded = verify(token, tokenConfig.jwt_userToken.secret!);

    const { sub } = decoded as TokenPayload;

    request.body.useridd = sub;
    
    return next();
  } catch {
    throw new AppExcepiton('Invalid token', 400);
  }
}
