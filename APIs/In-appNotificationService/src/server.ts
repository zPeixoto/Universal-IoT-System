import express, { Request, Response, NextFunction }  from 'express';
import 'express-async-errors';
import 'dotenv/config';
import { mongodbConnection } from './database/drivers/mongoose';
import AppException from './errors/AppException';
import axios from 'axios';

import routes from './routes';
import HttpServer from './servers/httpServer';
import WebSocketServer from './servers/webSocketServer';

const app = express();
const server = new HttpServer(app).server;
const webSocketServer = new WebSocketServer(server);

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

  server.listen(process.env.APP_PORT), () => {
    /*
    axios({
      method: 'POST',
      url: 'http://localhost:3000/register',
      headers: {'Content-type':'application/json'},
      data: 
        {
          apiName: process.env.APP_APINAME,
          protocol: process.env.APP_PROTOCOL,
          host: process.env.APP_HOST,
          port: process.env.APP_PORT,
        }
    }).then((response) => {
      console.log(response.data);
    })
    */
    console.log(`Microservice in-AppNotification - Listening on port ${process.env.APP_PORT}`);
  };
}

startServer()