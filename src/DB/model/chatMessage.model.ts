import mongoose, { HydratedDocument } from "mongoose";
import { IChatMessage } from "./../../Common/interface/chat.interface";

const chatMessageSchema = new mongoose.Schema<IChatMessage>(
  {
    chatId: { type: mongoose.Schema.Types.ObjectId, ref: "Chat", required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    attachments: [String],
    content: {
      type: String,
      trim: true,
      maxLength: 5000,
      required: function (this: IChatMessage) {
        return !this.attachments?.length;
      },
    },
  },
  {
    timestamps: true,
    strictQuery: true,
    autoIndex: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
  },
);

// history is always read per chat, oldest first
chatMessageSchema.index({ chatId: 1, createdAt: 1 });

export const ChatMessageModel: mongoose.Model<IChatMessage> =
  (mongoose.models.ChatMessage as mongoose.Model<IChatMessage> | undefined) ??
  mongoose.model<IChatMessage>("ChatMessage", chatMessageSchema);
export type HChatMessage = HydratedDocument<IChatMessage>;
