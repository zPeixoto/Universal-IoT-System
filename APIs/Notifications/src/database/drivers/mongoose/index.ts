import mongoose from 'mongoose';

export const mongodbConnection = async () => {
  try{
    mongoose.set('strictQuery', false);
    await mongoose.connect('mongodb://127.0.0.1:27017/dbNotificationsAPI');
    console.log('Connected to MongoDB');
  }catch(err){
    console.error(err);
  } 
}