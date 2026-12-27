import mongoose from "mongoose";
import { ChatTypeEnum } from "./../enum/chat.enum";
import { IUser } from "./user.interface";

export interface IChat {
  participants: mongoose.Types.ObjectId[] | IUser[];
  createdBy: mongoose.Types.ObjectId | IUser;
  type: ChatTypeEnum;
  groupName?: string;
  groupImage?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IChatMessage {
  chatId: mongoose.Types.ObjectId | IChat;
  createdBy: mongoose.Types.ObjectId | IUser;
  content: string;
  attachments?: string[];
  createdAt?: Date;
  updatedAt?: Date;
}
