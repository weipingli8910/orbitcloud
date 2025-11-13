// Common types for OrbitCloud Landing Zone

export type CloudProvider = 'aws' | 'azure' | 'gcp';

export type AccountStatus = 'active' | 'pending' | 'suspended' | 'failed';

export type AccountType = 'workload' | 'security' | 'shared-services' | 'sandbox';

export interface Account {
  id: string;
  name: string;
  cloudProvider: CloudProvider;
  accountId: string; // AWS account ID, Azure subscription ID, or GCP project ID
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

export interface Policy {
  id: string;
  name: string;
  cloudProvider: CloudProvider;
  policyType: 'scp' | 'azure-policy' | 'org-policy';
  description?: string;
  content: string;
  appliedTo: string[]; // Account IDs or OUs
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SecurityFinding {
  id: string;
  accountId: string;
  cloudProvider: CloudProvider;
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
  title: string;
  description: string;
  category: string;
  status: 'open' | 'resolved' | 'suppressed';
  remediation?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CostData {
  accountId: string;
  cloudProvider: CloudProvider;
  period: string; // YYYY-MM
  amount: number;
  currency: string;
  breakdown?: {
    service: string;
    amount: number;
  }[];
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

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'operator' | 'viewer' | 'auditor';
  permissions: string[];
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, any>;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
  meta?: {
    page?: number;
    total?: number;
    limit?: number;
  };
}

