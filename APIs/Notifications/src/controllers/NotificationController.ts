import { Request, Response } from 'express';

import { createNotificationService as createNotification} from '@services/CreateNotificationService';
import { updateNotificationService as updateNotification } from '@services/UpdateNotificationService';
import { filterNotificationService as filterNotification } from '@services/FilterNotificationService';

import { ISocketParamsRequest } from '@interfaces/index';

export default class NotificationController {
  public async create(request: ISocketParamsRequest, response: Response): Promise<Response> {
    const notification = await createNotification.exec(
      request.body 
    );
    
    const socketID = request.connectedUsers[notification.recipient_id];
    
    console.log(socketID)

    if(socketID){
      request.io!.to(socketID).emit('newNotification', {notifications: [notification], unixTimeStamp: Date.now().toString()})
      console.log([notification]);
    }

    return response.status(201).json(notification);
  }

  public async updateReadField(request: Request, response: Response): Promise<Response> {
    
    const notification = await updateNotification.exec({
      id: request.body._id, 
      readField: request.body.read
    });

    return response.json(notification);
  }

  public async filterByRecipientID(request: Request, response: Response): Promise<Response> {
    const notification = await filterNotification.byRecipientID(request.params.recipient_id);
    
    return response.json(notification);
  }

  public async filterByTimeRange(request: Request, response: Response): Promise<Response> {
    const notification = await filterNotification.byTimeRange({
      start_time: request.query.start as string,
      end_time: request.query.end as string
    });

    response.header('X-UnixTime-Server', Date.now().toString());
    return response.json(notification);
  }

  public async filterInLast_X_Hours(request: Request, response: Response): Promise<Response> {
    const notification = await filterNotification.inLast_X_Hours(request.user.id!, request.params.last);

    response.header('X-UnixTime-Server', Date.now().toString());
    return response.json(notification);
  }

}