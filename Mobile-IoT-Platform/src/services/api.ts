import axios from 'axios';
import { USER_SERVICE, DATA_EXCHANGE_SERVICE, NOTIFICATIONS_SERVICE, OTA_UPLOAD_SERVICE } from "react-native-dotenv"

export const userService = axios.create({
  baseURL: USER_SERVICE,
});

export const notificationService = axios.create({
  baseURL: NOTIFICATIONS_SERVICE,
});

export const dataExchangeService = axios.create({
  baseURL: DATA_EXCHANGE_SERVICE,
});

export const OTA_UploadService = axios.create({
  baseURL: OTA_UPLOAD_SERVICE,
});
