import { Router } from 'express';
import tokenConfig from '@config/tokens';
import DeviceController from '@controllers/http/DeviceController';
import ensureClientAuthenticated from '@middlewares/ensureClientAuthenticated';
import localhostAuthenticated from '@middlewares/localhostAuthenticated';

const routes = Router();

const deviceController = new DeviceController();

routes.get('/device/filter/deviceid/:id', ensureClientAuthenticated([tokenConfig.jwt_userToken.secret!, tokenConfig.jwt_apiToken.secret!], "users or apis") , deviceController.filterDeviceById);    // Utilizado por outros serviços (Slave Upload) e pelos utilizadores (Mobile App)
routes.get('/device/filter/online/deviceid/:id', ensureClientAuthenticated([tokenConfig.jwt_apiToken.secret!], "apis"), deviceController.filterDevicesOnlineById);                                   // Utilizado por outros serviços (Slave Upload)
routes.get('/device/filter/userid/:id', ensureClientAuthenticated([tokenConfig.jwt_userToken.secret!], "users"), deviceController.filterDevicesByUserId);                                            // Utilizado pelos utilizadores

routes.post('/device/create', localhostAuthenticated, deviceController.createDevice);

routes.use(ensureClientAuthenticated([tokenConfig.jwt_userToken.secret!], "users"));
routes.put('/device/unlink', deviceController.unlinkDeviceFromUser);
routes.put('/device/link', deviceController.linkDeviceFromUser);

export default routes;
