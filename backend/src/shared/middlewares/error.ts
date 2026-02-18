import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { ZodError } from 'zod';
import { zodErrorMap } from '../utils/zodErrorMap';
import RequestError from '../RequestError';

type ErrType = Error | ZodError;

class ErrorMiddleware {
  public static handle(err: ErrType, _req: Request, res: Response, _next: NextFunction) {
    let status = StatusCodes.INTERNAL_SERVER_ERROR;
    let message: string | string[] | undefined = 'Unexpected server error';
    let fields: Record<string, any> = {};

    if (err instanceof ZodError) {
      status = StatusCodes.BAD_REQUEST;
      [fields, message] = zodErrorMap(err);
    }

    if (err instanceof RequestError) {
      status = err.status;
      message = err.message;
    }

    // console.log(err);

    return res.status(status).json({ message, fields });
  };
}

export default ErrorMiddleware;
