import { Request, Response, NextFunction } from 'express';
import { costService } from '../services/cost.service';

export const costController = {
  async getCosts(req: Request, res: Response, next: NextFunction) {
    try {
      const costs = await costService.getCosts();
      res.json({
        success: true,
        data: costs,
      });
    } catch (error) {
      next(error);
    }
  },

  async getSummary(req: Request, res: Response, next: NextFunction) {
    try {
      const summary = await costService.getSummary();
      res.json({
        success: true,
        data: summary,
      });
    } catch (error) {
      next(error);
    }
  },
};

