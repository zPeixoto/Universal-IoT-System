import 'dotenv/config';
import 'express-async-errors';
import express, { Request, Response, NextFunction } from 'express';
import AppException from './errors/AppException';
import { mongodbConnection } from './database/drivers/mongoose';

import routes from './routes/http.routes'
import HttpServer from './servers/httpServer';
import CoAPServer from './servers/coapServer';

import DeviceController from './controllers/coap/DeviceController';

import WebSocketServer from './servers/webSocketServer';

// HTTP Server
const app = express();
const server = new HttpServer(app).server;

// Coap Server
const coapServer = new CoAPServer().server;

// WebSocket Server
const webSocketServer = new WebSocketServer(server);

// Middlewares
app.use(webSocketServer.reqDefinitionMiddleware);
app.use(express.json());
app.use(routes);

app.use((except: Error, request: Request, response: Response, next: NextFunction) => {
  if (except instanceof AppException){
    return response.status(except.statusCode as number).json({
      message: except.message
    });
  }
  
  console.error(except);

  return response.status(500).json({
    message: 'Internal server error'
  })
});

const startServers = async() => {
  await mongodbConnection();
  await DeviceController.verifyConnectionLoop();

  webSocketServer.connectionEvent();

  //CoAP Server
  coapServer.listen(Number(process.env.COAP_PORT), () => {
    console.log(`Servidor CoAP em execução na porta ${process.env.COAP_PORT}.`)
  });

  // HTTP Server
  server.listen(process.env.HTTP_PORT, () => {
    console.log(`Microservice Data-Exchange - Listening on port ${process.env.HTTP_PORT}`)
  });
}; 

startServers();
