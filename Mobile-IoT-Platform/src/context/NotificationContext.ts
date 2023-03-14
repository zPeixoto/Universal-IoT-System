import createDataContext from './createDataContext';
import { notificationsAPI } from '../configs/api';

import notifications from '../utils/notificationsUtils';
import notificationsUtils from '../utils/notificationsUtils';

// Função Reducer
const notificationReducer = (state: any, action: any) => {
	switch (action.type) {
    case 'add_error':
      return { ...state, errorMessage: action.payload };
    case 'clear_error_message':
      return { ...state, errorMessage: "" };
    case 'notifications':
      return { ...state, notifications: [ ...state.notifications,...action.notifications], notificationsUnread: action.notificationsUnread + state.notificationsUnread };
    case 'socket_connection':
      return { ...state, socketServer: action.socketServer };
    default:
      return state;
	}
};

const socketConnection = (dispatch: any) => async (socket) => {
  try {
    dispatch({ type: 'socket_connection', socketServer: socket });
  } catch (error) {
    dispatch({ type: 'add_error', payload: 'Error connecting server' });
  }
}

// notifications
const getNotificationsHTTP = (dispatch: any) => async () => {
	try {
		const response = await notificationsAPI.get(
			'/filter/lasthours/48',
			{
        headers: { 'Content-Type': 'application/json' }
      },
		);

    dispatch({ type: 'notifications', notifications: await notificationsUtils.syncTime(response.data, response.headers["x-unixtime-server"]), notificationsUnread: await notifications.unread(response.data) });
	} catch (err) {
    console.log(err.response.data)
		dispatch({ type: 'add_error', payload: 'Something went wrong with sign in' });
	}
};

const getNotificationsWebSocket = (dispatch: any) => async (notificationsObj: object[], unixtimeServer: string) => {
	try {
    dispatch({ type: 'notifications', notifications: await notificationsUtils.syncTime(notificationsObj, unixtimeServer), notificationsUnread: await notifications.unread(notificationsObj)});
	} catch (err) {
    console.log(err.response.data)
		dispatch({ type: 'add_error', payload: 'Something went wrong with sign in' });
	}
};

export const { Provider, Context } = createDataContext(
  notificationReducer,
  { socketConnection, getNotificationsHTTP, getNotificationsWebSocket },
  { errorMessage: '', notifications: [], notificationsUnread: 0},
);
