import axios from 'axios';

export const dataExchangeAPI = axios.create({
  baseURL: process.env.DATA_EXCHANGE_API,
});

export const devicesAPI = axios.create({
  baseURL: process.env.DEVICES_API,
});

export const notificationsAPI = axios.create({
  baseURL: process.env.NOTIFICATIONS_API,
});
