import axios from 'axios';
import { USERS_API, DATA_EXCHANGE_API, NOTIFICATIONS_API, SLAVE_UPLOAD_API, DEVICES_API } from "react-native-dotenv"

export const usersAPI = axios.create({
  baseURL: USERS_API,
});

export const notificationsAPI = axios.create({
  baseURL: NOTIFICATIONS_API,
});

export const dataExchangeAPI = axios.create({
  baseURL: DATA_EXCHANGE_API,
});

export const slaveUploadAPI = axios.create({
  baseURL: SLAVE_UPLOAD_API,
});

export const devicesAPI = axios.create({
  baseURL: DEVICES_API,
});

