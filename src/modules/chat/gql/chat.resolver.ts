import { GQLContext, getGQLAuthenticationCredentials } from "./../../../Common/utils/gqlAuth";
import { GQLValidation } from "./../../../middleware/validation.middleware";
import { chatService, ChatService } from "./../chat.service";
import * as validators from "./../chat.validation";

type SendMessageArgs = { input: { receiverId: string; content: string } };

export class ChatResolver {
  private readonly chatService: ChatService;
  constructor() {
    this.chatService = chatService;
  }

  chatHistory = async (_parent: unknown, args: { receiverId: string }, ctx: GQLContext) => {
    const { user } = await getGQLAuthenticationCredentials(ctx);
    const { receiverId } = await GQLValidation<{ receiverId: string }>(validators.chatHistory, args, ctx);
    return this.chatService.getChatHistory({ receiverId }, user);
  };

  sendMessage = async (_parent: unknown, args: SendMessageArgs, ctx: GQLContext) => {
    const { user } = await getGQLAuthenticationCredentials(ctx);
    // graphql builds input objects without a prototype, zod wants plain objects
    const { input } = await GQLValidation<SendMessageArgs>(validators.sendMessage, { input: { ...args.input } }, ctx);
    return this.chatService.sendMessage({ content: input.content, sendTo: input.receiverId }, user);
  };
}

export const chatResolver = new ChatResolver();
