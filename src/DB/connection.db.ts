import mongoose from "mongoose";
import { DB_URI } from "../config.js";
import express from 'express'
import { realtimeGateway } from '../modules/realtime/realtime.gateway.js';

export const bootstrapDB=async(app:express.Application,port:number)=>{
    try {
        await mongoose.connect(DB_URI,{serverSelectionTimeoutMS:30000})
        console.log('connect on DB ');
        const httpServer = app.listen(port,()=>console.log(`app is listening on port : ${port} `))
        await realtimeGateway.initializeIo(httpServer)
    } catch (error) {
        console.log({error});
        console.log(`fail on connecting DB`);
        process.exit(1)
    }
}
