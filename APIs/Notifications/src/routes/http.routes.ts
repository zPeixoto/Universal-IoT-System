import { Router } from 'express';
import tokenConfig from '@config/tokens';
import NoficationController from '@controllers/NotificationController';

import ensureClientAuthenticated from '@middlewares/ensureClientAuthenticated';


const routes = Router();
const notificationController = new NoficationController();

// Localhost Authenticated
routes.get('/filter', ensureClientAuthenticated([], "localhost"), notificationController.filterByTimeRange);
routes.post('/update/read_field', ensureClientAuthenticated([], "localhost"), notificationController.updateReadField);
routes.get('/filter/id/:recipient_id', ensureClientAuthenticated([], "localhost"), notificationController.filterByRecipientID); 
routes.get('/filter/lasthours/:last', ensureClientAuthenticated([], "localhost"), notificationController.filterInLast_X_Hours);

// Api and Localhost Authenticated
routes.post('/create', ensureClientAuthenticated([tokenConfig.jwt_apiToken.secret!], "apis or localhost"), notificationController.create); // Used by Slave-upload


export default routes;