import socketIO, { Socket } from 'socket.io-client';
import { notificationsAPI } from '../configs/api';
import {DefaultEventsMap} from "@socket.io/component-emitter";

let socket: Socket<DefaultEventsMap, DefaultEventsMap>

const socketCon = (userId: string) => {
  socket = socketIO(notificationsAPI.getUri(), {
    query: {
      user_id: userId,
      inlast: "48"
    },
    forceNew: true
  });
}

export { socketCon, socket }
