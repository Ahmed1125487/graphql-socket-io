import { GraphQLError } from "graphql";
import { NODE_ENV } from "./../../config";
import { ApplicationException } from "./application.exception";

const buildGQLError = (error: ApplicationException): GraphQLError => {
  return new GraphQLError(error.message, {
    extensions: {
      status: error.status,
      cause: error.cause,
      // the stack trace is for developers only
      ...(NODE_ENV === "production" ? {} : { stack: error.stack }),
    },
  });
};

export const toGQLError = (error: ApplicationException): never => {
  throw buildGQLError(error);
};

// errors thrown inside services reach the client with the same status codes as REST
export const formatGQLError = (error: Readonly<Error>): GraphQLError | Error => {
  if (!(error instanceof GraphQLError)) return error;
  const original = error.originalError;
  if (!original || original instanceof GraphQLError) return error;

  const path = error.path ? { path: error.path } : {};
  if (original instanceof ApplicationException) {
    const { message, extensions } = buildGQLError(original);
    return new GraphQLError(message, { ...path, extensions });
  }
  // anything unexpected (database, programming error) is logged, not leaked
  console.error(original);
  return new GraphQLError("Internal server error", { ...path, extensions: { status: 500 } });
};
