import { BadRequestException } from './../Common/exception';
import { languageEnum } from './../Common/enum/security.enum';
import { NextFunction, Request, Response } from 'express';
import { ZodType } from 'zod';
import { toGQLError } from './../Common/exception/gql.exception';
import { GQLContext } from './../Common/utils/gqlAuth';
type ValidationSchemaType= (lang:languageEnum)=> ZodType
// Accept-Language: ar  -> arabic messages, anything else -> english
const getLanguage = (req: Request): languageEnum =>
  String(req.headers["accept-language"] ?? "").toLowerCase().startsWith("ar")
    ? languageEnum.AR
    : languageEnum.EN;

export const validation = (schema:ValidationSchemaType) => {
  return (req:Request, res:Response, next:NextFunction):void => {
    const lang = getLanguage(req);
    const validationSchema =
      typeof schema === "function" ? schema(lang) : schema;
    const validationResult = validationSchema.safeParse({
      body: req.body ?? {},
      query: req.query,
      params: req.params,

    });

    if (!validationResult.success) {
      throw new  BadRequestException("validation error", validationResult.error.issues);
    }
    req.validate = validationResult.data;
    next();
  };
};

// same zod schemas, applied to the arguments of a resolver
export const GQLValidation = async <T>(schema: ValidationSchemaType, args: unknown, ctx: GQLContext): Promise<T> => {
  const validationResult = schema(getLanguage(ctx.req.raw)).safeParse(args);
  if (!validationResult.success) {
    toGQLError(new BadRequestException("validation error", validationResult.error.issues));
  }
  return validationResult.data as T;
};
