import { INotification } from '@database/drivers/mongoose/model/Notification';
import notificationRespository from '@database/drivers/mongoose/repositories/NotificationRepository';

import { IFilterByTimeRangeNotification } from '../interfaces'

import AppExcepiton from '@errors/AppException';

class FilterNotificationService {
  private notificationRepository;
  
  constructor(){
    this.notificationRepository = new notificationRespository();
  }

  public async byRecipientID(recipient_id: string): Promise<INotification[]>{
    let notifications: INotification[];
    
    try {
      notifications = await this.notificationRepository.filterByRecipientID(recipient_id)
    } catch (error) {
      throw new AppExcepiton('Error filter notification by recipient ID', 400);
    }

    return notifications
  }

  public async byTimeRange({ start_time, end_time }: IFilterByTimeRangeNotification): Promise<INotification[]>{
    let notifications: INotification[] = [];

    const oneDay = 24 * 60 * 60 * 1000; // hours*minutes*seconds*milliseconds
    const start_timeObj = new Date(Number(start_time));
    const end_timeObj = new Date(Number(end_time));

    if ( !((start_timeObj instanceof Date && !isNaN(start_timeObj.valueOf())) && end_timeObj instanceof Date && !isNaN(end_timeObj.valueOf())) ) {
      throw new AppExcepiton('Query string with invalid date', 400);
    }

    if(Math.round(Math.abs((Number(start_timeObj) - Number(end_timeObj)) / oneDay)) <= 31){
      try {
        const queryNotifications = await this.notificationRepository.filterByTimeRange(start_timeObj, end_timeObj)

        for (let i = 0; i < queryNotifications.length; i++) {
          notifications.push(queryNotifications[i].transform());
        }

      } catch (error) {
        throw new AppExcepiton('Error filter notification by time range', 400);
      }
    }else{
      throw new AppExcepiton('Limit query string exceeded (max 1 month)', 400);
    }

    return notifications
  }

  public async inLast_X_Hours(userId: string, in_last: string): Promise<INotification[]>{
    let notifications: INotification[] = [];

    const oneDay = 24 * 60 * 60 * 1000; // hours*minutes*seconds*milliseconds
    const in_lastUnix = Number(in_last) * 60 * 60 * 1000;
    const in_lastObj = new Date(Date.now() - in_lastUnix);


    if ( !(in_lastObj instanceof Date && !isNaN(in_lastObj.valueOf())) ) {
      throw new AppExcepiton('Query string with invalid date', 400);
    }

    if((in_lastUnix / oneDay) <= 31){
      try {
        const queryNotifications = await this.notificationRepository.filterInLast_X_Hours(userId, in_lastObj)

        for (let i = 0; i < queryNotifications.length; i++) {
          notifications.push(queryNotifications[i].transform());
        }

      } catch (error) {
        throw new AppExcepiton(`Error filter notification in last ${in_last} hours`, 400);
      }
    }else{
      throw new AppExcepiton('Limit query string exceeded (max 1 month)', 400);
    }
    return notifications
  }

}

export const filterNotificationService = new FilterNotificationService();