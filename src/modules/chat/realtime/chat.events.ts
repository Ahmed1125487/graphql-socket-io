import mongoose from "mongoose";
import { Server } from "socket.io";
import { BadRequestException } from "./../../../Common/exception";
import { IAuthSocket } from "./../../../Common/interface/auth.interface";
import { emitSocketError } from "./../../realtime/realtime.error";
import { chatService, ChatService } from "./../chat.service";

export class ChatEvent {
  private chatService: ChatService;
  constructor() {
    this.chatService = chatService;
  }

  sendMessage = async (data: any, socket: IAuthSocket, io: Server) => {
    try {
      const { content, sendTo } = data ?? {};
      const result = await this.chatService.sendMessage({ content, sendTo }, socket.data.user);
      // only the receiver's room, never io.emit for a private message
      io.to(`user:${sendTo}`).emit("new_message", result);
    } catch (error) {
      emitSocketError(socket, error);
    }
  };

  typing = (data: any, socket: IAuthSocket, io: Server) => {
    try {
      const { sendTo, isTyping } = data ?? {};
      if (!mongoose.isObjectIdOrHexString(sendTo) || typeof isTyping !== "boolean") {
        throw new BadRequestException("Invalid typing event");
      }
      io.to(`user:${sendTo}`).emit("user_typing", {
        userId: socket.data.userId,
        isTyping,
      });
    } catch (error) {
      emitSocketError(socket, error);
    }
  };
}

export const chatEvent = new ChatEvent();
