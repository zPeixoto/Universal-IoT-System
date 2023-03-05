import { Router } from 'express';

import NoficationController from '@controllers/NotificationController';

import ensureAuthenticated from '@middlewares/ensureAuthenticated';

const routes = Router();
const notificationController = new NoficationController();

routes.use(ensureAuthenticated);
routes.get('/filter', notificationController.filterByTimeRange);
routes.get('/filter/id/:recipient_id', notificationController.filterByRecipientID); 
routes.get('/filter/lasthours/:last', notificationController.filterInLast_X_Hours);

routes.post('/create', notificationController.create);
routes.post('/update', notificationController.updateReadField);

export default routes;