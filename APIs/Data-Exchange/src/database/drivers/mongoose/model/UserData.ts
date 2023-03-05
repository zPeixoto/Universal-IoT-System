import mongoose, { Schema } from 'mongoose';


export interface IUserData {
    userId: string;
    deviceId: string;
    content: string;
    delivered?: boolean;
}

const userDataSchema = new Schema(
    {
        userId: {
            type: String,
            required: true
        },
        deviceId: {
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


export default mongoose.model<IUserData>('userdata', userDataSchema);