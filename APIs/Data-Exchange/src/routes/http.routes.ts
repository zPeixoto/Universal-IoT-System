import { Router } from 'express';

import DeviceController from '@controllers/http/DeviceController';
import ensureUserAuthenticated from '@middlewares/ensureUserAuthenticated';
import localhostAuthenticated from '@middlewares/localhostAuthenticated';

const routes = Router();

const deviceController = new DeviceController();

routes.get('/device/filter/deviceid/:id', deviceController.filterDeviceById);                 // Utilizado por outros serviços (Slave Upload)
routes.get('/device/filter/userid/:id', deviceController.filterDevicesByUserId);
routes.get('/device/filter/online/deviceid/:id', deviceController.filterDevicesOnlineById);   // Utilizado por outros serviços (Slave Upload)

routes.post('/device/create', localhostAuthenticated, deviceController.createDevice);

routes.use(ensureUserAuthenticated);
routes.put('/device/unlink', deviceController.unlinkDeviceFromUser);
routes.put('/device/link', deviceController.linkDeviceFromUser);

export default routes;
