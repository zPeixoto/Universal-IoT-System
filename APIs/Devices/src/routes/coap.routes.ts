import { IncomingMessage, OutgoingMessage } from 'coap';

import DeviceController from '@controllers/coap/DeviceController';

const deviceController = new DeviceController();

const routes = {
    "/connection_device": function(req: IncomingMessage, res: OutgoingMessage){
        deviceController.execAuthentication(req, res);
    },

    "/association_device": function(req: IncomingMessage, res: OutgoingMessage){
        deviceController.execAssociation(req, res);
    },
}

export default routes;
