import mongoose from "mongoose";
import { BadRequestException, NotFoundException } from "./../../Common/exception";
import { ChatMessageRepository, ChatRepository, UserRepository } from "./../../Common/repository";
import { ChatTypeEnum } from "./../../Common/enum/chat.enum";
import { toObjectId } from "./../../Common/utils/objectId";
import { HUser } from "./../../DB/model/user.model";

export class ChatService {
  private readonly userRepository: UserRepository;
  private readonly chatRepository: ChatRepository;
  private readonly chatMessageRepository: ChatMessageRepository;

  constructor() {
    this.userRepository = new UserRepository();
    this.chatRepository = new ChatRepository();
    this.chatMessageRepository = new ChatMessageRepository();
  }

  // the other side of the conversation must be a real, confirmed, not archived account
  private async findReceiver(receiverId: string, user: HUser): Promise<mongoose.Types.ObjectId> {
    if (!mongoose.isObjectIdOrHexString(receiverId)) {
      throw new BadRequestException("Invalid receiver id");
    }
    const id = toObjectId(receiverId);
    if (user._id.equals(id)) {
      throw new BadRequestException("Cannot chat with yourself");
    }
    const receiver = await this.userRepository.findOne({
      filter: { _id: id, confirmEmail: { $exists: true } },
    });
    if (!receiver) {
      throw new NotFoundException("Receiver not found");
    }
    return id;
  }

  private async findDirectChat(
    senderId: mongoose.Types.ObjectId,
    receiverId: mongoose.Types.ObjectId,
  ) {
    return this.chatRepository.findOne({
      filter: {
        type: ChatTypeEnum.INDIVIDUAL,
        participants: { $all: [senderId, receiverId], $size: 2 },
      },
    });
  }

  // used by both socket "send_message" and the GraphQL "sendMessage" mutation
  async sendMessage({ content, sendTo }: { content: string; sendTo: string }, user: HUser) {
    if (typeof content !== "string" || !content.trim() || content.trim().length > 5000) {
      throw new BadRequestException("Message content must contain between 1 and 5000 characters");
    }
    const receiverId = await this.findReceiver(sendTo, user);

    let chat = await this.findDirectChat(user._id, receiverId);
    if (!chat) {
      chat = await this.chatRepository.createOne({
        data: {
          createdBy: user._id,
          participants: [user._id, receiverId],
          type: ChatTypeEnum.INDIVIDUAL,
        },
      });
    }

    return this.chatMessageRepository.createOne({
      data: { chatId: chat._id, createdBy: user._id, content: content.trim() },
    });
  }

  async getChatHistory({ receiverId }: { receiverId: string }, user: HUser) {
    const id = await this.findReceiver(receiverId, user);
    const chat = await this.findDirectChat(user._id, id);
    if (!chat) return [];

    return this.chatMessageRepository.find({
      filter: { chatId: chat._id },
      options: { sort: { createdAt: 1 } },
    });
  }
}

export const chatService = new ChatService();
