import { z } from "zod";
import { languageEnum } from "./../../Common/enum";
import { mongoId } from "./../post/post.validation";

export const chatHistory = (lang: languageEnum) =>
  z.strictObject({
    receiverId: mongoId(lang),
  });

export const sendMessage = (lang: languageEnum) =>
  z.strictObject({
    input: z.strictObject({
      receiverId: mongoId(lang),
      content: z.string().trim().min(1).max(5000),
    }),
  });
