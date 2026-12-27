import { Request } from "express";
import { bearerAuth } from "./../../middleware/authentication.middleware";
import { HUser } from "./../../DB/model/user.model";
import { jWTpayloadtype } from "./../service/token.service";
import { tokenTypeEnum } from "./../enum/security.enum";
import { ApplicationException } from "./../exception/application.exception";
import { UnAuthorizedException } from "./../exception/domain.exception";
import { toGQLError } from "./../exception/gql.exception";

export interface GQLRequest {
  raw: Request;
}

export interface GQLContext {
  req: GQLRequest;
  authError?: ApplicationException;
  [key: PropertyKey]: unknown;
}

// runs once per request: if a token was sent, verify it and attach user + payload
export const createGQLContext = async (request: GQLRequest): Promise<GQLContext> => {
  try {
    if (request.raw.headers.authorization) {
      await bearerAuth({ req: request.raw, tokenType: tokenTypeEnum.ACCESS });
    }
  } catch (error) {
    // kept for the protected resolvers, throwing here would turn a bad token into a 500
    if (error instanceof ApplicationException) {
      return { req: request, authError: error };
    }
    throw error;
  }
  return { req: request };
};

// call it at the start of every protected resolver
export const getGQLAuthenticationCredentials = async (
  ctx: GQLContext,
): Promise<{ user: HUser; payload: jWTpayloadtype }> => {
  const { user, payload } = ctx.req.raw;
  if (!user || !payload) {
    toGQLError(ctx.authError ?? new UnAuthorizedException("Authentication required"));
  }
  return { user, payload };
};
