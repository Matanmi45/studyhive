import type { Request, Response, NextFunction } from "express";
//import type { ZodSchema } from "zod";
import z from "zod";

export function validateBody<T extends z.ZodTypeAny>(schema: T) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        message: "Invalid request body. Not correct",
        errors: z.flattenError(result.error)
        //errors: result.error.issues.map((issue) => issue.message),
      });
    }

    req.body = result.data;
    next();
  };
}

