import { Request, Response, NextFunction } from 'express';
import { accountService } from '../services/account.service';
import { ApiError } from '../middleware/errorHandler';

export const accountController = {
  async listAccounts(req: Request, res: Response, next: NextFunction) {
    try {
      const { provider } = req.query;
      const accounts = await accountService.listAccounts(
        provider as string | undefined
      );

      res.json({
        success: true,
        data: accounts,
      });
    } catch (error) {
      next(error);
    }
  },

  async getAccount(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const account = await accountService.getAccountById(id);

      if (!account) {
        const error: ApiError = new Error('Account not found');
        error.statusCode = 404;
        error.code = 'ACCOUNT_NOT_FOUND';
        return next(error);
      }

      res.json({
        success: true,
        data: account,
      });
    } catch (error) {
      next(error);
    }
  },

  async provisionAccount(req: Request, res: Response, next: NextFunction) {
    try {
      const provisionData = req.body;
      const result = await accountService.provisionAccount(provisionData);

      res.status(201).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  async deleteAccount(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await accountService.deleteAccount(id);

      res.json({
        success: true,
        data: { message: 'Account deleted successfully' },
      });
    } catch (error) {
      next(error);
    }
  },

  async updateAccount(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const updates = req.body;
      const account = await accountService.updateAccount(id, updates);

      res.json({
        success: true,
        data: account,
      });
    } catch (error) {
      next(error);
    }
  },
};

