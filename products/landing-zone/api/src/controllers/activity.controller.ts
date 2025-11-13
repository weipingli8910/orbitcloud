import { Request, Response, NextFunction } from 'express';
import { activityService } from '../services/activity.service';

export const activityController = {
  async getActivity(req: Request, res: Response, next: NextFunction) {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const activities = await activityService.getRecentActivity(limit);
      res.json({
        success: true,
        data: activities,
      });
    } catch (error) {
      next(error);
    }
  },
};

