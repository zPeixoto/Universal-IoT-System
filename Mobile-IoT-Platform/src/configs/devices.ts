import axios from 'axios';
import { DEVICE_IP } from "react-native-dotenv"

export const deviceIP = axios.create({
  baseURL: DEVICE_IP,
});
