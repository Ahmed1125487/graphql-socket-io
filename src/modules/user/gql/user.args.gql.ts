import { GraphQLNonNull, GraphQLString } from "graphql";

export const sayHi = {
  name: { type: new GraphQLNonNull(GraphQLString) },
};
