import axios from 'axios';

export const dataExchangeService = axios.create({
  baseURL: process.env.DATA_EXCHANGE_SERVICE,
});

export const notificationService = axios.create({
  baseURL: process.env.NOTIFICATION_SERVICE,
});
