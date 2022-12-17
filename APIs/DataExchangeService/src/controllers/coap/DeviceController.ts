import { IncomingMessage, OutgoingMessage } from "coap";
import AppExcepiton from '@errors/AppException';
import ReadDeviceService from '@services/DeviceService';

import { IAuthDevice } from '../../interfaces'
import { IDeviceData } from "@database/drivers/mongoose/model/DeviceData";

import WebSocketServer from "@servers/webSocketServer";

export let listOfObservers: { [key: string]: { deviceObserver: OutgoingMessage, deviceIP: string }} = {}; 

class DeviceController{
    
    public async execAuthentication(req: IncomingMessage, res: OutgoingMessage) {
        if (req.headers['Observe'] !== 0){
            const error = new AppExcepiton('The current route needs the observe header equal to 0', '4.02');
            res.statusCode = error.statusCode as string;
            res.end(JSON.stringify({ message: error.message }));
        }else{
            let data: IAuthDevice = JSON.parse(req.payload.toString().replace(/[']/g, "\""));
            
            if(data.sessionToken){ // Autenticação com token de autenticação 
                try {
                    const msg = await ReadDeviceService.verifyAuthToken(data.sessionToken);
                    res.write(JSON.stringify({
                        ...msg,
                        url: req.url
                    }));
                    
                    listOfObservers[msg.validateToken.sub] = { deviceObserver: res, deviceIP: req.rsinfo.address};
                } catch (error) {
                    if(error instanceof AppExcepiton){
                        res.statusCode = error.statusCode as string;
                        res.end(JSON.stringify({ message: error.message, responseCode: error.responseCode, url: req.url }));
                    }
                }
            }else{ // Autenticação sem token de autenticação
                try {
                    const msg = await ReadDeviceService.auth(data.id, data.password!, req.url);
                    res.write(JSON.stringify({
                        ...msg,
                        url: req.url
                    }));

                    listOfObservers[data.id] = { deviceObserver: res, deviceIP: req.rsinfo.address};
                } catch (error) {
                    if(error instanceof AppExcepiton){
                        res.statusCode = error.statusCode as string;
                        res.end(JSON.stringify({ message: error.message, responseCode: error.responseCode, url: req.url }));
                    }
                }
            }
        }
    }

    public async execAssociation(req: IncomingMessage, res: OutgoingMessage) {
        if (req.headers['Observe'] !== 0){
            const error = new AppExcepiton('The current route needs the observe header equal to 0', '4.02');
            res.statusCode = error.statusCode as string;
            res.end(JSON.stringify({ message: error.message }));
        }else{

        }
    }

    public async execDataExchangeUserToDevice(req: IncomingMessage, res: OutgoingMessage){ // User -> Device
        const data: IDeviceData = JSON.parse(req.payload.toString().replace(/[']/g, "\""));
        
        const msg = await ReadDeviceService.saveData(data);
        
        res.end(JSON.stringify({
            ...msg,
            url: req.url
        }));

        const { userId } = await ReadDeviceService.filterByDeviceId(data.deviceId);
        
        if(!userId)
            return; // Dispositivo não tem nenhum utilizador associado
        else
            WebSocketServer.sendDataUsers(userId, data);
    }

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
    
    public static async verifyConnectionLoop() {
        if(Object.entries(listOfObservers).length){
            for (const [deviceID, res] of Object.entries(listOfObservers)) {
                //console.log(res);
                if(!res.deviceObserver.write('{"message":"verifify conection"}')){ // Verificação de ligação ao dipositivo
                    delete listOfObservers[deviceID];
                    console.log(`Apagou o dipositivo com o ID ${deviceID}`);
                }
            }
        }

        Object.entries(listOfObservers).length ? console.log('Dispositivos observadores: ' + Object.keys(listOfObservers)) : console.log('Não há observers');

        setTimeout(this.verifyConnectionLoop.bind(this), 10000);
    }
}

export default DeviceController;
