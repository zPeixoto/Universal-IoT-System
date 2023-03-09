import { Router } from 'express';

import NoficationController from '@controllers/NotificationController';

import ensureUserAuthenticated from '@middlewares/ensureUserAuthenticated';
import ensureApiAuthenticated from '@middlewares/ensureApiAuthenticated';
import ensureLocalhostAuthenticated from '@middlewares/localhostAuthenticated';

const routes = Router();
const notificationController = new NoficationController();

// Localhost Authenticated
routes.get('/filter', ensureLocalhostAuthenticated, notificationController.filterByTimeRange);
routes.get('/filter/id/:recipient_id', ensureLocalhostAuthenticated, notificationController.filterByRecipientID); 

// User Authenticated
routes.get('/filter/lasthours/:last', ensureUserAuthenticated, notificationController.filterInLast_X_Hours);

// Api Authenticated
routes.post('/create', ensureApiAuthenticated, notificationController.create);
routes.post('/update/read_field', ensureApiAuthenticated, notificationController.updateReadField);

export default routes;