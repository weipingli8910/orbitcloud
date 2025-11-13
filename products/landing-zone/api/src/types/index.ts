export type CloudProvider = 'aws' | 'azure' | 'gcp';
export type AccountStatus = 'active' | 'pending' | 'suspended' | 'failed';
export type AccountType = 'workload' | 'security' | 'shared-services' | 'sandbox';

export interface Account {
  id: string;
  name: string;
  cloudProvider: CloudProvider;
  accountId: string;
  accountType: AccountType;
  status: AccountStatus;
  region?: string;
  createdAt: string;
  updatedAt: string;
  tags?: Record<string, string>;
  metadata?: Record<string, any>;
}

export interface ProvisionRequest {
  accountName: string;
  email: string;
  cloudProvider: CloudProvider;
  accountType: AccountType;
  region?: string;
  tags?: Record<string, string>;
  configuration?: Record<string, any>;
}

export interface ProvisionResponse {
  requestId: string;
  accountId?: string;
  status: 'pending' | 'in-progress' | 'completed' | 'failed';
  message?: string;
  createdAt: string;
}

export interface DashboardStats {
  totalAccounts: number;
  accountsByProvider: Record<CloudProvider, number>;
  totalCost: number;
  costByProvider: Record<CloudProvider, number>;
  securityFindings: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  complianceScore: number;
  recentActivity: Activity[];
}

export interface Activity {
  id: string;
  type: 'provision' | 'update' | 'delete' | 'policy' | 'security';
  resource: string;
  resourceId: string;
  cloudProvider: CloudProvider;
  user: string;
  timestamp: string;
  status: 'success' | 'failed' | 'pending';
  message?: string;
}

