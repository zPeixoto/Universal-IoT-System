import { IncomingMessage, OutgoingMessage } from 'coap';

import DeviceController from '@controllers/coap/DeviceController';

const deviceController = new DeviceController();

const routes = {
    "/data_exchange_device-to-user": function(req: IncomingMessage, res: OutgoingMessage){
        deviceController.execDataExchangeDeviceToUser(req, res);
    }
}

export default routes;
