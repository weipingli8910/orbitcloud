import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { errorHandler } from './errorHandler';

export function validate(schema: z.ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      errorHandler(error, req, res, next);
    }
  };
}

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const provisionSchema = z.object({
  accountName: z.string().min(3).max(50),
  email: z.string().email(),
  cloudProvider: z.enum(['aws', 'azure', 'gcp']),
  accountType: z.enum(['workload', 'security', 'shared-services', 'sandbox']),
  region: z.string().optional(),
  tags: z.record(z.string()).optional(),
  configuration: z.record(z.any()).optional(),
});

export const validateLogin = validate(loginSchema);
export const validateProvisionRequest = validate(provisionSchema);

