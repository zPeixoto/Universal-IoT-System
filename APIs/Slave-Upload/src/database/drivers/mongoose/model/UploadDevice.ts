import mongoose, { Schema } from 'mongoose';

export interface IFiles{
    nameFile: string;
    encoding: string;
    size: number;
    file: Buffer;
}

export interface IUploadDevice{
    _id?: string;
    userId: string;
    deviceId: string;
    firmwareLanguage: string;
    uploaded?: boolean;
    uploadedDate?: Date;
    files: IFiles[];
}

const uploadDeviceSchema = new Schema(
    {
        userId: {
            type: String,
            required: true
        },
        deviceId: {
            type: String,
            required: true
        },
        firmwareLanguage: {
            type: String,
            required: true
        },
        uploaded: {
            type: Boolean,
            required: false
        },
        uploadedDate: {
            type: Date,
            required: false
        },
        files: {
            type: [Object],
            required: true           
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);


export default mongoose.model<IUploadDevice>('firmwareupload', uploadDeviceSchema);
