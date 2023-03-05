import { Router } from 'express';
import multer from 'multer';

import ensureAuthenticated from '@middlewares/ensureAuthenticated';
import UploadDeviceController from '@controllers/http/UploadDeviceController';

const routes = Router();

const uploadDeviceController = new UploadDeviceController();

routes.use(ensureAuthenticated);
routes.post('/upload/device/', multer().array('file'), uploadDeviceController.uploadToDevice);

export default routes;
