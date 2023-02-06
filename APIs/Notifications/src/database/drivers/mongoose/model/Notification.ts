import mongoose, { Schema, Document } from 'mongoose';


export interface INotification extends Document {
    titleContent: string;
    content?: string;
    recipient_id: string;
    read?: boolean;
    notificationType: number;
    transform: () => INotification
}

const notificationSchema = new Schema(
    {
        titleContent: {
            type: String,
            required: true
        },
        content: {
          type: String,
          default: ""
        },
        recipient_id: {
          type: String,
          required: true
        },
        read: {
            type: Boolean,
            default: false
        },
        notificationType: {
            type: Number,
            required: true
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
); 

notificationSchema.method('transform', function() {
    var obj: any = this.toObject();

    //Rename fields
    obj.id = obj._id;
    delete obj._id;

    return obj;
});

export default mongoose.model<INotification>('Notification', notificationSchema);

