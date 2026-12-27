import { GQLContext, getGQLAuthenticationCredentials } from "./../../../Common/utils/gqlAuth";
import { userService, UserService } from "./../user.service";

export class UserResolver {
  private userService: UserService;
  constructor() {
    this.userService = userService;
  }

  welcome = (_parent: unknown, args: { name: string }) => {
    return { name: args.name };
  };

  profile = async (_parent: unknown, _args: unknown, ctx: GQLContext) => {
    const { user } = await getGQLAuthenticationCredentials(ctx);
    return this.userService.profile(user);
  };
}

export const userResolver = new UserResolver();
