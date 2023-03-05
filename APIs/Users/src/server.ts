import 'dotenv/config';
import 'reflect-metadata';
import 'express-async-errors';

import express, { Request, Response, NextFunction } from 'express';

import rateLimited from '@middlewares/rateLimiters';
import routes from '@routes/http.routes';
import uploadConfig from '@config/upload';

import AppException from '@errors/AppException';

const app = express();

app.use(rateLimited);
app.use(express.json());
app.use('/files', express.static(uploadConfig.directory));
app.use(routes);

app.use((err: Error, request: Request, response: Response, next: NextFunction) => {
  if (err instanceof AppException) {
    return response.status(err.statusCode).json({
      status: 'error',
      message: err.message,
    });
  }

  console.error(err);

  // Erro inesperado...
  return response.status(500).json({
    status: 'error',
    message: 'Internal server error',
  });
});

app.listen(process.env.HTTP_PORT, () => {
  console.log(`Microservice Users - Listening on port ${process.env.HTTP_PORT}`);
});
