import 'dotenv/config';
import 'express-async-errors';
import AppException from '@errors/AppException';
import { mongodbConnection } from '@database/drivers/mongoose';
import express, { Request, Response, NextFunction }  from 'express';

import routes from '@routes/http.routes';
import HttpServer from '@servers/httpServer';
import WebSocketServer from '@servers/webSocketServer';

// HTTP Server
const app = express();
const server = new HttpServer(app).server;
const webSocketServer = new WebSocketServer(server);

// Middlewares
app.use(webSocketServer.reqDefinitionMiddleware);
app.use(express.json());
app.use(routes);

app.use((except: Error, request: Request, response: Response, next: NextFunction) => {
  if (except instanceof AppException){
    return response.status(except.statusCode).json({
      message: except.message
    });
  }
  
  console.error(except);

  return response.status(500).json({
    message: 'Internal server error'
  })
});

const startServer = async () => {
  await mongodbConnection();
  
  webSocketServer.connectionEvent();

  // HTTP Service
  server.listen(process.env.HTTP_PORT, () => {
    console.log(`Microservice Notifications - Listening on port ${process.env.HTTP_PORT}`);
  });
}

startServer()