import mongoose, { HydratedDocument } from "mongoose";
import { IChat } from "./../../Common/interface/chat.interface";
import { ChatTypeEnum } from "./../../Common/enum/chat.enum";

const chatSchema = new mongoose.Schema<IChat>(
  {
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }],
    type: { type: Number, enum: ChatTypeEnum, default: ChatTypeEnum.INDIVIDUAL },
    groupImage: { type: String },
    groupName: {
      type: String,
      required: function (this: IChat) {
        return this.type == ChatTypeEnum.GROUP;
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

// the direct chat between two users is looked up on every message
chatSchema.index({ participants: 1, type: 1 });

chatSchema.virtual("messages", {
  localField: "_id",
  foreignField: "chatId",
  ref: "ChatMessage",
});

export const ChatModel: mongoose.Model<IChat> =
  (mongoose.models.Chat as mongoose.Model<IChat> | undefined) ??
  mongoose.model<IChat>("Chat", chatSchema);
export type HChat = HydratedDocument<IChat>;
