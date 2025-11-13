import { Request, Response, NextFunction } from 'express';
import { policyService } from '../services/policy.service';

export const policyController = {
  async listPolicies(req: Request, res: Response, next: NextFunction) {
    try {
      const policies = await policyService.listPolicies();
      res.json({
        success: true,
        data: policies,
      });
    } catch (error) {
      next(error);
    }
  },

  async createPolicy(req: Request, res: Response, next: NextFunction) {
    try {
      const policy = await policyService.createPolicy(req.body);
      res.status(201).json({
        success: true,
        data: policy,
      });
    } catch (error) {
      next(error);
    }
  },

  async getPolicy(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const policy = await policyService.getPolicy(id);
      res.json({
        success: true,
        data: policy,
      });
    } catch (error) {
      next(error);
    }
  },

  async updatePolicy(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const policy = await policyService.updatePolicy(id, req.body);
      res.json({
        success: true,
        data: policy,
      });
    } catch (error) {
      next(error);
    }
  },

  async deletePolicy(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await policyService.deletePolicy(id);
      res.json({
        success: true,
        data: { message: 'Policy deleted' },
      });
    } catch (error) {
      next(error);
    }
  },
};

