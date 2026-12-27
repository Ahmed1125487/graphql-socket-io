import { RoleEnum } from "./../../../Common/enum/user.enum";
import { GQLContext, getGQLAuthenticationCredentials } from "./../../../Common/utils/gqlAuth";
import { GQLAuthorization } from "./../../../middleware/authentication.middleware";
import { GQLValidation } from "./../../../middleware/validation.middleware";
import { postService, PostService } from "./../post.service";
import * as validators from "./../post.validation";

export class PostResolver {
  private postService: PostService;
  constructor() {
    this.postService = postService;
  }

  // admin only, the same authorization example as the lecture
  getPost = async (_parent: unknown, args: { postId: string }, ctx: GQLContext) => {
    const { user } = await getGQLAuthenticationCredentials(ctx);
    GQLAuthorization(RoleEnum.ADMIN, user);
    const { postId } = await GQLValidation<{ postId: string }>(validators.getPost, args, ctx);
    return this.postService.getOnePost(postId, user);
  };

  feed = async (_parent: unknown, args: { page?: number; limit?: number }, ctx: GQLContext) => {
    const { user } = await getGQLAuthenticationCredentials(ctx);
    const { page, limit } = await GQLValidation<{ page: number; limit: number }>(validators.feed, args, ctx);
    return this.postService.findFeed(user, page, limit);
  };
}

export const postResolver = new PostResolver();
