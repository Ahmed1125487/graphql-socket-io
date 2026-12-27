import {
  GraphQLBoolean,
  GraphQLEnumType,
  GraphQLFieldConfig,
  GraphQLID,
  GraphQLList,
  GraphQLNonNull,
  GraphQLObjectType,
  GraphQLString,
} from "graphql";
import { AccountStatusEnum, GenderEnum, ProviderEnum, RoleEnum } from "./../../../Common/enum";
import { userService } from "./../user.service";

// mongoose gives Date objects, the client should get ISO strings
export const dateField: GraphQLFieldConfig<any, unknown> = {
  type: GraphQLString,
  resolve: (source, _args, _ctx, info) => source[info.fieldName]?.toISOString() ?? null,
};

export const sayHiType = new GraphQLObjectType({
  name: "sayHiResponse",
  fields: {
    name: { type: GraphQLString },
  },
});

export const AccountStatusGQLEnum = new GraphQLEnumType({
  name: "AccountStatusEnum",
  values: {
    ACTIVE: { value: AccountStatusEnum.ACTIVE },
    ARCHIVE: { value: AccountStatusEnum.ARCHIVE },
  },
});
export const GenderGQLEnum = new GraphQLEnumType({
  name: "GenderEnum",
  values: {
    FEMALE: { value: GenderEnum.FEMALE },
    MALE: { value: GenderEnum.MALE },
  },
});
export const UserRoleGQLEnum = new GraphQLEnumType({
  name: "RoleEnum",
  values: {
    ADMIN: { value: RoleEnum.ADMIN },
    USER: { value: RoleEnum.USER },
  },
});
export const ProviderGQLEnum = new GraphQLEnumType({
  name: "ProviderEnum",
  values: {
    GOOGLE: { value: ProviderEnum.GOOGLE },
    SYSTEM: { value: ProviderEnum.SYSTEM },
  },
});

// what other people are allowed to see (no email, phone or password)
export const publicUserType = new GraphQLObjectType({
  name: "PublicUserType",
  fields: {
    _id: { type: new GraphQLNonNull(GraphQLID) },
    firstName: { type: new GraphQLNonNull(GraphQLString) },
    lastName: { type: GraphQLString },
    username: { type: GraphQLString },
    image: { type: GraphQLString },
  },
});

// the logged in user's own profile
export const userType = new GraphQLObjectType({
  name: "OneUserType",
  fields: () => ({
    _id: { type: new GraphQLNonNull(GraphQLID) },
    firstName: { type: new GraphQLNonNull(GraphQLString) },
    lastName: { type: GraphQLString },
    username: { type: GraphQLString },
    email: { type: new GraphQLNonNull(GraphQLString) },
    phone: { type: GraphQLString },
    bio: { type: GraphQLString },
    image: { type: GraphQLString },
    coverImage: { type: new GraphQLList(GraphQLString) },
    isPrivate: { type: new GraphQLNonNull(GraphQLBoolean) },
    status: { type: new GraphQLNonNull(AccountStatusGQLEnum) },
    gender: { type: new GraphQLNonNull(GenderGQLEnum) },
    role: { type: new GraphQLNonNull(UserRoleGQLEnum) },
    provider: { type: new GraphQLNonNull(ProviderGQLEnum) },
    DOB: dateField,
    confirmEmail: dateField,
    changeStatusAt: dateField,
    changeCredentialsTime: dateField,
    createdAt: dateField,
    updatedAt: dateField,
    // resolved only when the query asks for them
    followers: {
      type: new GraphQLList(publicUserType),
      resolve: (user) => userService.connections(user._id, "followers"),
    },
    following: {
      type: new GraphQLList(publicUserType),
      resolve: (user) => userService.connections(user._id, "following"),
    },
  }),
});
