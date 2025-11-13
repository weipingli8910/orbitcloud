import { http, HttpResponse } from 'msw';
import type { Account, DashboardStats, Activity, ProvisionRequest } from '@/lib/types';

// Mock data
const mockAccounts: Account[] = [
  {
    id: '1',
    name: 'dev-workload-01',
    cloudProvider: 'aws',
    accountId: '123456789012',
    accountType: 'workload',
    status: 'active',
    region: 'us-east-1',
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
    tags: { environment: 'dev', team: 'platform' },
  },
  {
    id: '2',
    name: 'prod-workload-01',
    cloudProvider: 'aws',
    accountId: '234567890123',
    accountType: 'workload',
    status: 'active',
    region: 'us-west-2',
    createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
    tags: { environment: 'prod', team: 'platform' },
  },
  {
    id: '3',
    name: 'security-account',
    cloudProvider: 'aws',
    accountId: '345678901234',
    accountType: 'security',
    status: 'active',
    region: 'us-east-1',
    createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '4',
    name: 'azure-subscription-01',
    cloudProvider: 'azure',
    accountId: 'sub-12345678-1234-1234-1234-123456789012',
    accountType: 'workload',
    status: 'active',
    region: 'eastus',
    createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '5',
    name: 'gcp-project-01',
    cloudProvider: 'gcp',
    accountId: 'gcp-project-123456',
    accountType: 'workload',
    status: 'pending',
    region: 'us-central1',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const mockActivities: Activity[] = [
  {
    id: '1',
    type: 'provision',
    resource: 'dev-workload-02',
    resourceId: '6',
    cloudProvider: 'aws',
    user: 'admin@example.com',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    status: 'success',
    message: 'Account provisioned successfully',
  },
  {
    id: '2',
    type: 'update',
    resource: 'prod-workload-01',
    resourceId: '2',
    cloudProvider: 'aws',
    user: 'operator@example.com',
    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    status: 'success',
    message: 'Policy updated',
  },
  {
    id: '3',
    type: 'security',
    resource: 'security-account',
    resourceId: '3',
    cloudProvider: 'aws',
    user: 'system',
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    status: 'success',
    message: 'Security baseline applied',
  },
];

const mockDashboardStats: DashboardStats = {
  totalAccounts: mockAccounts.length,
  accountsByProvider: {
    aws: mockAccounts.filter((a) => a.cloudProvider === 'aws').length,
    azure: mockAccounts.filter((a) => a.cloudProvider === 'azure').length,
    gcp: mockAccounts.filter((a) => a.cloudProvider === 'gcp').length,
  },
  totalCost: 125000,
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
  recentActivity: mockActivities,
};

// MSW handlers
export const handlers = [
  // Auth
  http.post('/api/v1/auth/login', async ({ request }) => {
    const body = await request.json() as { email: string; password: string };
    
    // Mock successful login
    if (body.email && body.password) {
      return HttpResponse.json({
        success: true,
        data: {
          token: 'mock-jwt-token-12345',
          user: {
            id: '1',
            email: body.email,
            name: 'Test User',
            role: 'admin',
            permissions: ['*'],
          },
        },
      });
    }
    
    return HttpResponse.json(
      { success: false, error: { code: 'AUTH_FAILED', message: 'Invalid credentials' } },
      { status: 401 }
    );
  }),

  // Get accounts
  http.get('/api/v1/accounts', ({ request }) => {
    const url = new URL(request.url);
    const provider = url.searchParams.get('provider');
    
    let accounts = mockAccounts;
    if (provider) {
      accounts = mockAccounts.filter((a) => a.cloudProvider === provider);
    }
    
    return HttpResponse.json({
      success: true,
      data: accounts,
    });
  }),

  // Get single account
  http.get('/api/v1/accounts/:id', ({ params }) => {
    const account = mockAccounts.find((a) => a.id === params.id);
    
    if (!account) {
      return HttpResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Account not found' } },
        { status: 404 }
      );
    }
    
    return HttpResponse.json({
      success: true,
      data: account,
    });
  }),

  // Provision account
  http.post('/api/v1/provision', async ({ request }) => {
    const body = await request.json() as ProvisionRequest;
    
    // Simulate async provisioning
    const newAccount: Account = {
      id: String(mockAccounts.length + 1),
      name: body.accountName,
      cloudProvider: body.cloudProvider,
      accountId: `${body.cloudProvider}-${Date.now()}`,
      accountType: body.accountType,
      status: 'pending',
      region: body.region,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tags: body.tags,
    };
    
    mockAccounts.push(newAccount);
    
    return HttpResponse.json({
      success: true,
      data: {
        requestId: `req-${Date.now()}`,
        accountId: newAccount.id,
        status: 'pending',
        message: 'Provisioning request submitted',
        createdAt: new Date().toISOString(),
      },
    });
  }),

  // Delete account
  http.delete('/api/v1/accounts/:id', ({ params }) => {
    const index = mockAccounts.findIndex((a) => a.id === params.id);
    
    if (index === -1) {
      return HttpResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Account not found' } },
        { status: 404 }
      );
    }
    
    mockAccounts.splice(index, 1);
    
    return HttpResponse.json({
      success: true,
      data: { message: 'Account deleted' },
    });
  }),

  // Dashboard stats
  http.get('/api/v1/dashboard/summary', () => {
    return HttpResponse.json({
      success: true,
      data: mockDashboardStats,
    });
  }),

  // Activity
  http.get('/api/v1/activity', ({ request }) => {
    const url = new URL(request.url);
    const limit = parseInt(url.searchParams.get('limit') || '50', 10);
    
    return HttpResponse.json({
      success: true,
      data: mockActivities.slice(0, limit),
    });
  }),

  // Policies
  http.get('/api/v1/policies', () => {
    return HttpResponse.json({
      success: true,
      data: [],
    });
  }),

  // Security findings
  http.get('/api/v1/security/findings', () => {
    return HttpResponse.json({
      success: true,
      data: [],
    });
  }),

  // Compliance
  http.get('/api/v1/security/compliance', () => {
    return HttpResponse.json({
      success: true,
      data: {
        score: 87,
        frameworks: ['CIS', 'NIST'],
      },
    });
  }),

  // Costs
  http.get('/api/v1/costs', () => {
    return HttpResponse.json({
      success: true,
      data: [],
    });
  }),
];

