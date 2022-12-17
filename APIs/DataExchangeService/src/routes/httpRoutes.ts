import { Router } from 'express';

import DeviceController from '@controllers/http/DeviceController';
import ensureAuthenticated from '@middlewares/ensureAuthenticated';
const routes = Router();

const deviceController = new DeviceController();

routes.post('/device/create', deviceController.createDevice);
routes.get('/device/filter/deviceid/:id', deviceController.filterDeviceById);
routes.get('/device/filter/userid/:id', deviceController.filterDevicesByUserId);
routes.get('/device/filter/online/deviceid/:id', deviceController.filterDevicesOnlineById);

routes.use(ensureAuthenticated);

routes.put('/device/unlink', deviceController.unlinkDeviceFromUser);
routes.put('/device/link', deviceController.linkDeviceFromUser);

export default routes;
