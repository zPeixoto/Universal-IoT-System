import axios from 'axios';

export const dataExchangeAPI = axios.create({
  baseURL: process.env.DATA_EXCHANGE_API,
});

export const notificationAPI = axios.create({
  baseURL: process.env.NOTIFICATION_API,
});
