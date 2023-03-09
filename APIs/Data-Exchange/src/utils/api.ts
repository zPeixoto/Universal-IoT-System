import axios from 'axios';

export const devicesAPI = axios.create({
  baseURL: process.env.DEVICES_API,
});
