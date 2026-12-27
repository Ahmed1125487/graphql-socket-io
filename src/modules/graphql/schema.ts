import { GraphQLObjectType, GraphQLSchema } from "graphql";
import { userGqlSchema } from "./../user/gql";
import { postGQLSchema } from "./../post/gql";
import { chatGqlSchema } from "./../chat/gql";

const query = new GraphQLObjectType({
  name: "Root_Schema_Query",
  description: "All the queries of the social app",
  fields: {
    ...userGqlSchema.registerQuery(),
    ...postGQLSchema.registerQuery(),
    ...chatGqlSchema.registerQuery(),
  },
});

const mutation = new GraphQLObjectType({
  name: "Root_Schema_Mutation",
  description: "All the mutations of the social app",
  fields: {
    ...userGqlSchema.registerMutation(),
    ...postGQLSchema.registerMutation(),
    ...chatGqlSchema.registerMutation(),
  },
});

export const schema = new GraphQLSchema({ query, mutation });
