import { Router } from 'express';
import multer from 'multer';

import UserController from '@controllers/http/UserController';

import ensureAuthenticated from '@middlewares/ensureAuthenticated';
import uploadConfig from '@config/upload';

const routes = Router();
const upload = multer(uploadConfig);

const userController = new UserController();

// Sessions Routes
routes.post('/sessions', userController.createSession);

// Users Routes
routes.post('/users', userController.createUser);

// Token Routes
routes.post('/token/refresh_sessiontoken', userController.refreshSessionToken);
routes.post('/token/refresh_associationtoken', userController.refreshAssociationToken);

// Profile
routes.use(ensureAuthenticated);
routes.get('/profile', userController.showProfile);
routes.put('/profile', userController.updateProfile);
routes.patch('/profile/avatar', upload.single('avatar'), userController.updateProfile);

export default routes;
