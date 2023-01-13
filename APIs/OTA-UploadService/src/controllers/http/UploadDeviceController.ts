import { Express, Request, Response } from 'express';
import 'multer';
import UploadDeviceService from '../../services/UploadDeviceService';
import AppException from '../../errors/AppException'
import { IUploadDevice } from '../../database/drivers/mongoose/model/UploadDevice';

interface MulterRequest extends Request {
    files: any;
}

class UploadDeviceController{

    public async uploadToDevice(request: Request, response: Response): Promise<Response> {
        let reqData: any;

        try {
            reqData = JSON.parse(request.body.data);
            reqData.files = [];
        } catch (error) {
            console.log(error)
            throw new AppException("Error parsing JSON" , 401);
        }
        // console.log(request);
        (request as MulterRequest).files.forEach((element: Express.Multer.File) =>{
            reqData.files.push({
                nameFile: element.originalname,
                encoding: element.encoding,
                size: element.size,
                file: element.buffer
            })
        });

        reqData.files.push({
            nameFile: 'info.txt',
            encoding: '7bit',
            size: request.body.data.length,
            file: Buffer.from(request.body.data)
        })
        
        //console.log(reqData);

        const uploadRequest = await UploadDeviceService.submitUploadRequest(
            reqData
        );

        return response.status(201).json({ 
            message: "The upload request has been submitted, you will be notified when it is completed.",
            data: uploadRequest
        });
    }      
}

export default UploadDeviceController;
