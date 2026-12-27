import { GraphQLString } from "graphql";
import { userResolver, UserResolver } from "./user.resolver";
import * as UserGQLTypes from "./user.types.gql";
import * as UserGqlArgs from "./user.args.gql";

export class UserGqlSchema {
  private userResolver: UserResolver;
  constructor() {
    this.userResolver = userResolver;
  }

  registerQuery() {
    return {
      sayHi: {
        type: GraphQLString,
        args: { name: { type: GraphQLString } },
        resolve: (_parent: unknown, args: { name?: string }) => args.name,
      },
      profile: {
        type: UserGQLTypes.userType,
        resolve: this.userResolver.profile,
      },
    };
  }

  registerMutation() {
    return {
      welcome: {
        type: UserGQLTypes.sayHiType,
        args: UserGqlArgs.sayHi,
        resolve: this.userResolver.welcome,
      },
    };
  }
}

export const userGqlSchema = new UserGqlSchema();
