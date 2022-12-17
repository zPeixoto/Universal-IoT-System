import 'dotenv/config';
import 'express-async-errors';
import express, { Request, Response, NextFunction } from 'express';
import { mongodbConnection } from './database/drivers/mongoose';
import AppException from './errors/AppException';

import routes from './routes/httpRoutes'
import HttpServer from './servers/httpServer';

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


// app.get('/bootloader.bin', (req: any, res: any) => {
//     console.log(req.url);
//     res.sendFile(__dirname + '\\bootloader.bin');
// });

const startServers = async() => {
    await mongodbConnection();

    // HTTP Server
    server.listen(process.env.HTTP_PORT, () => {
      console.log(`Servidor HTTP em execução na porta ${process.env.HTTP_PORT}.`)
    });
};
  
startServers();
  