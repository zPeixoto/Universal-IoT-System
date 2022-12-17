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

    "/data_exchange_user-to-device": function(req: IncomingMessage, res: OutgoingMessage){
        deviceController.execDataExchangeUserToDevice(req, res);
    },

    "/data_exchange_device-to-user": function(req: IncomingMessage, res: OutgoingMessage){
        deviceController.execDataExchangeDeviceToUser(req, res);
    }
}

export default routes;
