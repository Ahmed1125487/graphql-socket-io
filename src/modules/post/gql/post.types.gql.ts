import {
  GraphQLEnumType,
  GraphQLID,
  GraphQLInt,
  GraphQLList,
  GraphQLNonNull,
  GraphQLObjectType,
  GraphQLString,
} from "graphql";
import { PrivacyEnum, ReactionEnum } from "./../../../Common/enum/post.enum";
import { dateField, publicUserType } from "./../../user/gql/user.types.gql";

export const PrivacyGQLEnum = new GraphQLEnumType({
  name: "PrivacyEnum",
  values: {
    PUBLIC: { value: PrivacyEnum.PUBLIC },
    FOLLOWERS: { value: PrivacyEnum.FOLLOWERS },
    ONLY_ME: { value: PrivacyEnum.ONLY_ME },
  },
});
export const EmojiGQLEnum = new GraphQLEnumType({
  name: "EmojiEnum",
  values: {
    LIKE: { value: ReactionEnum.LIKE },
    LOVE: { value: ReactionEnum.LOVE },
    HAPPY: { value: ReactionEnum.HAPPY },
    SAD: { value: ReactionEnum.SAD },
  },
});

const oneReactionType = new GraphQLObjectType({
  name: "OneReactionResponse",
  fields: {
    _id: { type: new GraphQLNonNull(GraphQLID) },
    createdBy: { type: publicUserType },
    reaction: { type: new GraphQLNonNull(EmojiGQLEnum) },
    createdAt: dateField,
    updatedAt: dateField,
  },
});

export const onePostType = new GraphQLObjectType({
  name: "OnePostResponse",
  fields: {
    _id: { type: new GraphQLNonNull(GraphQLID) },
    content: { type: GraphQLString },
    owner: { type: publicUserType },
    privacy: { type: new GraphQLNonNull(PrivacyGQLEnum) },
    reactions: { type: new GraphQLList(oneReactionType) },
    createdAt: dateField,
    updatedAt: dateField,
  },
});

export const postFeedType = new GraphQLObjectType({
  name: "PostFeedResponse",
  fields: {
    count: { type: new GraphQLNonNull(GraphQLInt) },
    limit: { type: new GraphQLNonNull(GraphQLInt) },
    pages: { type: new GraphQLNonNull(GraphQLInt) },
    currentPage: { type: new GraphQLNonNull(GraphQLInt) },
    docs: { type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(onePostType))) },
  },
});
