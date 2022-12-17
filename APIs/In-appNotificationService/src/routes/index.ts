import { Router } from 'express';

import NoficationController from '../controllers/NotificationController';

const routes = Router();
const notificationController = new NoficationController();

/* Lista todos as notificações de um determinado ID (utilizador);
 * 
 * 
 * 
 */
routes.get('/filter/id/:recipient_id', notificationController.filterByRecipientID); 

routes.get('/filter', notificationController.filterByTimeRange);

routes.get('/filter/lasthours/:last', notificationController.filterInLast_X_Hours);
/* Utilizado por clientes
 * 
 */

routes.post('/create', notificationController.create);
routes.post('/update', notificationController.updateReadField);

export default routes;