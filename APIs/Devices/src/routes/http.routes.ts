import { Router } from 'express';
import tokenConfig from '@config/tokens';
import DeviceController from '@controllers/http/DeviceController';
import ensureClientAuthenticated from '@middlewares/ensureClientAuthenticated';

const routes = Router();

const deviceController = new DeviceController();

// Localhost Authenticated
routes.post('/device/create', ensureClientAuthenticated([], "localhost"), deviceController.createDevice);
routes.put('/device/link', deviceController.linkDeviceFromUser);

// Api (Slave Upload) or User Authenticated
routes.get('/device/filter/deviceid/:id', ensureClientAuthenticated([tokenConfig.jwt_userToken.secret!, tokenConfig.jwt_apiToken.secret!], "users or apis") , deviceController.filterDeviceById);

// Api (Slave Upload) Authenticated
routes.get('/device/filter/online/deviceid/:id', ensureClientAuthenticated([tokenConfig.jwt_apiToken.secret!], "apis"), deviceController.filterDevicesOnlineById);                                   

// User Authenticated
routes.use(ensureClientAuthenticated([tokenConfig.jwt_userToken.secret!], "users"));
routes.put('/device/unlink', deviceController.unlinkDeviceFromUser);
routes.get('/device/filter/userid/:id', deviceController.filterDevicesByUserId);                                           

export default routes;
