import { Request, Response } from 'express';

import { listOfObservers } from '../coap/DeviceController';
import DeviceService from '@services/DeviceService';
import GenerateToken from '@services/GenerateTokens';

class DeviceController{

    public async createDevice(request: Request, response: Response): Promise<Response> {
        const device = await DeviceService.create(
            request.body
        );

        return response.status(201).json(device);
    }

    public async filterDevicesByUserId(request: Request, response: Response): Promise<Response> {
        const devices = await DeviceService.filterByUserId(
            request.params.id
        );

        return response.status(201).json(devices);
    }

    public async filterDeviceById(request: Request, response: Response): Promise<Response> {
        const device = await DeviceService.filterByDeviceId(
            request.params.id
        );

        return response.status(201).json(device);
    }

    public async filterDevicesOnlineById(request: Request, response: Response): Promise<Response> {
        if(listOfObservers[request.params.id])
            return response.status(201).json({message: "The device is online" , isOnline: true, deviceIP: listOfObservers[request.params.id].deviceIP});
        else
            return response.status(201).json({message: "The device ins't online" , isOnline: false});
    }

    public async unlinkDeviceFromUser(request: Request, response: Response): Promise<Response> {
        const device = await DeviceService.unlinkDevice(
            request.body.id,
            request.body.useridd,
        );
  
        return response.status(201).json(device);
    }

    public async linkDeviceFromUser(request: Request, response: Response): Promise<Response> {
        const device = await DeviceService.linkDevice(
            request.body.id, 
            request.body.useridd
        );
  
        return response.status(201).json(device);
    }

    public async generateAssociationToken(request: Request, response: Response): Promise<Response>{
        console.log(request.body.useridd);
        const deviceAssociationToken = await new GenerateToken().generateDeviceAssociationToken(request.body.useridd);
    
        return response.status(200).json(deviceAssociationToken);
    }
}

export default DeviceController;
