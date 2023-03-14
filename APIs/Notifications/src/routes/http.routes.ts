import { Router } from 'express';
import tokenConfig from '@config/tokens';
import NoficationController from '@controllers/NotificationController';

import ensureClientAuthenticated from '@middlewares/ensureClientAuthenticated';


const routes = Router();
const notificationController = new NoficationController();

// Localhost Authenticated
routes.get('/filter', ensureClientAuthenticated([], "localhost"), notificationController.filterByTimeRange);
routes.get('/filter/id/:recipient_id', ensureClientAuthenticated([], "localhost"), notificationController.filterByRecipientID); 

// User Authenticated
routes.get('/filter/lasthours/:last', ensureClientAuthenticated([tokenConfig.jwt_userToken.secret!], "users"), notificationController.filterInLast_X_Hours);

// Api and Localhost Authenticated
routes.post('/create', ensureClientAuthenticated([tokenConfig.jwt_apiToken.secret!], "apis or localhost"), notificationController.create); // Used by Slave-upload

// Api (Slave Upload) Authenticated
routes.post('/update/read_field', ensureClientAuthenticated([tokenConfig.jwt_apiToken.secret!], "apis"), notificationController.updateReadField); // Not used by any api

export default routes;