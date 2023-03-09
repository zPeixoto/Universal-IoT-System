import { IncomingMessage, OutgoingMessage } from "coap";

import AppExcepiton from '@errors/AppException';
import ReadDeviceService from '@services/DeviceService';
import { IDeviceData } from "@database/drivers/mongoose/model/DeviceData";

export let listOfObservers: { [key: string]: { deviceObserver: OutgoingMessage, deviceIP: string }} = {}; 

class DeviceController{
    public async execDataExchangeDeviceToUser(req: IncomingMessage, res: OutgoingMessage){ // Device -> User
        let data: IDeviceData;

        try {
            data = JSON.parse(req.payload.toString().replace(/[']/g, "\""));
        } catch (error) {
            throw new AppExcepiton('Invalid JSON', '4.06');
        }

        const msg = await ReadDeviceService.saveData(data);
        
        res.end(JSON.stringify({
             ...msg,
             url: req.url
        }));
    }
}

export default DeviceController;
