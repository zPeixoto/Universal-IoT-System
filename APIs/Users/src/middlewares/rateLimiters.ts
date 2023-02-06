import { Request, Response, NextFunction } from 'express';
import { RateLimiterMemory } from 'rate-limiter-flexible';

import AppError from '@errors/AppError';

const opts = {
  points: 2, // 6 points
  duration: 3, // Per second
};

const rateLimiter = new RateLimiterMemory(opts);

export default async function rateLimite( request: Request, response: Response, next: NextFunction ): Promise<void> {
  try {
    await rateLimiter.consume(request.ip);
    return next();
  } catch (error) {
    throw new AppError('Too many requests. Wait a few seconds', 429);
  }
}
