import { Request }  from 'express';
import { Server } from 'socket.io';

export interface ISocketParamsRequest extends Request {
  io?: Server,
  connectedUsers?: any
}