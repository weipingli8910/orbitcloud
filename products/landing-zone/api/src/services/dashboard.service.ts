import { accountService } from './account.service';
import { activityService } from './activity.service';
import type { DashboardStats } from '../types';

export const dashboardService = {
  async getSummary(): Promise<DashboardStats> {
    const accounts = await accountService.listAccounts();
    
    const accountsByProvider = {
      aws: accounts.filter((a) => a.cloudProvider === 'aws').length,
      azure: accounts.filter((a) => a.cloudProvider === 'azure').length,
      gcp: accounts.filter((a) => a.cloudProvider === 'gcp').length,
    };

    const activities = await activityService.getRecentActivity(10);

    return {
      totalAccounts: accounts.length,
      accountsByProvider,
      totalCost: 125000, // Mock data
      costByProvider: {
        aws: 75000,
        azure: 35000,
        gcp: 15000,
      },
      securityFindings: {
        critical: 2,
        high: 5,
        medium: 12,
        low: 8,
      },
      complianceScore: 87,
      recentActivity: activities,
    };
  },
};

