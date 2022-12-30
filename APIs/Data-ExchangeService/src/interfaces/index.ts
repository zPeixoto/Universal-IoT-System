import { Request }  from 'express';
import { Server } from 'socket.io';

export interface IAuthDevice{
  id: string;
  password: string;
  sessionToken: string;
}

export interface ISocketParamsRequest extends Request {
  io?: Server,
  connectedUsers?: any
}