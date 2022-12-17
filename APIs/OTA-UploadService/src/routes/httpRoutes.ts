import express, { Router } from 'express';

import multer from 'multer';

import UploadDeviceController from '../controllers/http/UploadDeviceController';

const routes = Router();

const uploadDeviceController = new UploadDeviceController();

routes.post('/upload/device/', multer().array('file'), uploadDeviceController.uploadToDevice);

export default routes;
