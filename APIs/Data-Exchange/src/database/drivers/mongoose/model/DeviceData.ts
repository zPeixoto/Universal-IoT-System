import mongoose, { Schema } from 'mongoose';


export interface IDeviceData {
    deviceId: string;
    userId: string;
    content: string;
    delivered?: boolean;
}

const deviceDataSchema = new Schema(
    {
        deviceId: {
            type: String,
            required: true
        },
        userId: {
            type: String,
            required: true
        },
        content: {
            type: String,
            default: ""
        },
        delivered: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);


export default mongoose.model<IDeviceData>('devicedata', deviceDataSchema);
