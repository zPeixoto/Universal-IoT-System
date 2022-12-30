import { Response, NextFunction }  from 'express';
import { Server, Socket } from 'socket.io';
import { ISocketParamsRequest } from '../interfaces';
import httpServer from 'http';
import * as coap from "coap";
import userService from '@services/UserService'
import { IDeviceData } from '@database/drivers/mongoose/model/DeviceData';
import ReadDeviceService from '@services/DeviceService';
import { listOfObservers } from '@controllers/coap/DeviceController';
class WebSocketServer{

  // Propriedades
  private io: Server;
  static connectedUsers: { [key: string]: any } = new Object();

  // Construtor
  constructor(server: httpServer.Server ){
    this.io = new Server(server, {
      allowUpgrades: false
    });
  }
  
  // Middlewares
  public reqDefinitionMiddleware = (request: ISocketParamsRequest, res: Response, next: NextFunction) => {
    request.io = this.io;
    request.connectedUsers = WebSocketServer.connectedUsers;

    next();
  };

  // Funções
  public connectionEvent(){
    this.io.on('connection', async (socket) => {
      try {
        const user_id = socket.handshake.query.user_id as string;

        WebSocketServer.connectedUsers[user_id] = socket;
        console.log('User with id: ' + user_id + ' -> connected');

        socket.on('message', async (data) => {
          const { userId } = await ReadDeviceService.filterByDeviceId(data.deviceId);

          if(userId == data.userId){
            await userService.saveData(data);
          }else{
            return;
          }
          console.log(listOfObservers[data.deviceId]);
          if(listOfObservers[data.deviceId]){
            const req = coap.request({
              host: listOfObservers[data.deviceId].deviceIP,
              pathname: '/data_exchange_user-to-device',
              method: 'POST',
              confirmable: true
            })
            req.end(`{"content": "${data.content}"}`)
          }
          else
            return;
        });
  
        socket.on('disconnect', () => {
          console.log("Desconectou-se");
          delete WebSocketServer.connectedUsers[user_id];
        });

      } catch (error) {
        console.log(error);
      }
    });
  }

  public static sendDataUsers(user_id: string, data: IDeviceData){
    try {
      if(!this.connectedUsers[user_id])
        return; // Utilizador não se encontra online/na página de visualização de dados

      this.connectedUsers[user_id].emit("message", data);
    } catch (error) {
      console.log(error);
    }
  }
}

export default WebSocketServer;
