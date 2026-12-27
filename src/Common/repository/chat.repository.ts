import { IChat } from "./../interface/chat.interface";
import { ChatModel } from "./../../DB/model/chat.model";
import { DataBaseRepository } from "./base.repository";

export class ChatRepository extends DataBaseRepository<IChat> {
  constructor() {
    super(ChatModel);
  }
}
