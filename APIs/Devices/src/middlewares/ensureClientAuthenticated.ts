import { verify } from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

import AppExcepiton from '@errors/AppException'

interface TokenPayload {
  iat: number;
  exp: number;
  sub: string;
}

export default function ensureAuthenticated(jwt_tokenSecret: string[], client: string) {
  return function (request: Request, response: Response, next: NextFunction): void{
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      throw new AppExcepiton(`This endpoint is only authorized for authenticated ${client}`, 401);
    }
  
    const [, token] = authHeader.split(' ');
  

    for (let i = 0; i < jwt_tokenSecret.length; i++) {
      try {
        const decoded = verify(token, jwt_tokenSecret[i]);

        const { sub } = decoded as TokenPayload;

        if(sub){
          request.body.useridd = sub;  
        }

        return next();
      } catch {
        continue;
      }
    }

    throw new AppExcepiton('Invalid token', 400);
  }
}
