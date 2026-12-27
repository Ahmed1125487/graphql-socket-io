import { IChatMessage } from "./../interface/chat.interface";
import { ChatMessageModel } from "./../../DB/model/chatMessage.model";
import { DataBaseRepository } from "./base.repository";

export class ChatMessageRepository extends DataBaseRepository<IChatMessage> {
  constructor() {
    super(ChatMessageModel);
  }
}
