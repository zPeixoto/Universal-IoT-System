import { Request, Response, NextFunction } from 'express';

import AppExcepiton from '@errors/AppException'

export default function localhostAuthenticated(request: Request, response: Response, next: NextFunction): void {
  const ip = request.headers['x-forwarded-for'] || request.socket.remoteAddress;

  console.log(ip);
  if (ip !== '127.0.0.1' && ip !== '::ffff:127.0.0.1' && ip !== '::1' && ip !== 'localhost') {
    throw new AppExcepiton('This endpoint is for authorized users only', 401);
  }

  return next();
}
