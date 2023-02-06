import { Request }  from 'express';
import { Server } from 'socket.io';

export interface ICreateNotification {
  titleContent: string
  content?: string;
  recipient_id: string;
  notificationType: number;
}

export interface IUpdateReadFieldNotification {
  id: string
  readField: boolean;
}

export interface IFilterByTimeRangeNotification {
  start_time: string;
  end_time: string;
}

export interface ISocketParamsRequest extends Request {
  io?: Server,
  connectedUsers?: any
}