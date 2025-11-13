import { Request, Response, NextFunction } from 'express';
import { securityService } from '../services/security.service';

export const securityController = {
  async getFindings(req: Request, res: Response, next: NextFunction) {
    try {
      const findings = await securityService.getFindings();
      res.json({
        success: true,
        data: findings,
      });
    } catch (error) {
      next(error);
    }
  },

  async getCompliance(req: Request, res: Response, next: NextFunction) {
    try {
      const compliance = await securityService.getCompliance();
      res.json({
        success: true,
        data: compliance,
      });
    } catch (error) {
      next(error);
    }
  },
};

