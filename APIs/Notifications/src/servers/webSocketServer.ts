import { Response, NextFunction }  from 'express';
import { Server } from 'socket.io';
import { ISocketParamsRequest } from '@interfaces/index';
import httpServer from 'http';
import { filterNotificationService as filterNotification } from '@services/FilterNotificationService';
import { updateNotificationService as updateNotification } from '@services/UpdateNotificationService';

class WebSocketServer{

  // Propriedades
  private io: Server;
  private connectedUsers: { [key: string]: any } = new Object();
  
  // Middlewares
  public reqDefinitionMiddleware = (request: ISocketParamsRequest, res: Response, next: NextFunction) => {
    request.io = this.io;
    request.connectedUsers = this.connectedUsers;

    next();
  };

  // Construtor
  constructor(server: httpServer.Server ){
    this.io = new Server(server, {
      //allowUpgrades: false
    });
  }
  
  // Funções
  public connectionEvent(){
    this.io.on('connection', async (socket) => {
      try {
        const user_id = socket.handshake.query.user_id as string;
        const inLast = socket.handshake.query.inlast as string;
        
        this.connectedUsers[user_id] = socket.id;
        console.log(this.connectedUsers);
  
        const notifications = await filterNotification.inLast_X_Hours(user_id, inLast);
        socket.send({ notifications: notifications, unixTimeStamp: Date.now().toString() })

        socket.on('update/read_field', async (notificationId: string) => {
          const notifications = await updateNotification.exec({ id: notificationId, readField: true });
          socket.send({ notifications: notifications });
        });
  
        socket.on('disconnect', () => {
          console.log("Desconectou-se -> " + this.connectedUsers[user_id]);
          delete this.connectedUsers[user_id];
        });
      } catch (error) {
        console.log(error);
      }
    });
  }
}

export default WebSocketServer;
