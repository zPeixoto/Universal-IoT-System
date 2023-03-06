import { Router } from 'express';
import multer from 'multer';

import UserController from '@controllers/http/UserController';

import ensureUserAuthenticated from '@middlewares/ensureUserAuthenticated';
import uploadConfig from '@config/upload';

const routes = Router();
const upload = multer(uploadConfig);

const userController = new UserController();

// Sessions Routes
routes.post('/sessions', userController.createSession);

// Users Routes
routes.post('/users', userController.createUser);
routes.post('/users/refresh_sessiontoken', userController.refreshSessionToken);
routes.use(ensureUserAuthenticated);
routes.post('/users/generate_associationtoken', userController.generateAssociationToken);

// Profile (Estas rotas já são afetadas pelo middleware de autenticação acima)
routes.get('/profile', userController.showProfile);
routes.put('/profile', userController.updateProfile);
routes.patch('/profile/avatar', upload.single('avatar'), userController.updateAvatar);

export default routes;
