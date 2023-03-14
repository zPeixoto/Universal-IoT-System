import { Router } from 'express';
import multer from 'multer';

import ensureUserAuthenticated from '@middlewares/ensureUserAuthenticated';
import UploadDeviceController from '@controllers/http/UploadDeviceController';

const routes = Router();

const uploadDeviceController = new UploadDeviceController();

// User Authenticated
routes.use(ensureUserAuthenticated);
routes.post('/upload/device/', multer().array('file'), uploadDeviceController.uploadToDevice);

export default routes;
