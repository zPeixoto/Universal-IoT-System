import 'dotenv/config';
import 'express-async-errors';
import express, { Request, Response, NextFunction } from 'express';
import { mongodbConnection } from '@database/drivers/mongoose';
import AppException from '@errors/AppException';

import routes from '@routes/http.routes'
import HttpServer from '@servers/httpServer';

// HTTP Server
const app = express();
const server = new HttpServer(app).server;

// Middlewares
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

    // HTTP Service
    server.listen(process.env.HTTP_PORT, () => {
      console.log(`Microservice Slave-Upload - Listening on port ${process.env.HTTP_PORT}`)
    });
};
  
startServers();
  