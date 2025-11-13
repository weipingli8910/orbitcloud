import type { Account, ProvisionRequest, ProvisionResponse } from '../types';
import { awsService } from './providers/aws.service';
import { azureService } from './providers/azure.service';
import { gcpService } from './providers/gcp.service';
import { logger } from '../utils/logger';

// In a real app, this would use Prisma to query the database
// For now, using in-memory storage
let accounts: Account[] = [];

export const accountService = {
  async listAccounts(cloudProvider?: string): Promise<Account[]> {
    if (cloudProvider) {
      return accounts.filter((a) => a.cloudProvider === cloudProvider);
    }
    return accounts;
  },

  async getAccountById(id: string): Promise<Account | null> {
    return accounts.find((a) => a.id === id) || null;
  },

  async provisionAccount(data: ProvisionRequest): Promise<ProvisionResponse> {
    try {
      // Call the appropriate cloud provider service
      let providerResult: any;
      let cloudAccountId: string;

      switch (data.cloudProvider) {
        case 'aws': {
          const result = await awsService.createAccount({
            accountName: data.accountName,
            email: data.email,
            accountType: data.accountType,
            organizationalUnitId: data.configuration?.organizationalUnitId,
            roleName: data.configuration?.roleName,
          });

          if (result.status === 'FAILED') {
            throw new Error(result.failureReason || 'AWS account creation failed');
          }

          providerResult = result;
          cloudAccountId = result.accountId || '';
          break;
        }

        case 'azure': {
          const result = await azureService.createSubscription({
            subscriptionName: data.accountName,
            billingAccountId: data.configuration?.billingAccountId,
            managementGroupId: data.configuration?.managementGroupId,
            offerType: data.configuration?.offerType,
          });

          if (result.status === 'failed') {
            throw new Error(result.error || 'Azure subscription creation failed');
          }

          providerResult = result;
          cloudAccountId = result.subscriptionId || '';
          break;
        }

        case 'gcp': {
          const result = await gcpService.createProject({
            projectName: data.accountName,
            projectId: data.configuration?.projectId,
            parent: data.configuration?.parent,
            labels: data.tags,
          });

          if (result.status === 'failed') {
            throw new Error(result.error || 'GCP project creation failed');
          }

          providerResult = result;
          cloudAccountId = result.projectId || '';
          break;
        }

        default:
          throw new Error(`Unsupported cloud provider: ${data.cloudProvider}`);
      }

      // Store account in database (in real app, use Prisma)
      const accountId = `acc-${Date.now()}`;
      const newAccount: Account = {
        id: accountId,
        name: data.accountName,
        cloudProvider: data.cloudProvider,
        accountId: cloudAccountId,
        accountType: data.accountType,
        status: providerResult.status === 'SUCCEEDED' || providerResult.status === 'active' ? 'active' : 'pending',
        region: data.region,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        tags: data.tags,
        metadata: {
          requestId: providerResult.requestId,
          providerResponse: providerResult,
        },
      };

      accounts.push(newAccount);

      return {
        requestId: providerResult.requestId || `req-${Date.now()}`,
        accountId: accountId,
        status: newAccount.status === 'active' ? 'completed' : 'pending',
        message: `${data.cloudProvider.toUpperCase()} ${data.cloudProvider === 'aws' ? 'account' : data.cloudProvider === 'azure' ? 'subscription' : 'project'} created successfully`,
        createdAt: new Date().toISOString(),
      };
    } catch (error: any) {
      logger.error('Account provisioning failed:', error);
      throw new Error(`Failed to provision account: ${error.message}`);
    }
  },

  async deleteAccount(id: string): Promise<void> {
    const index = accounts.findIndex((a) => a.id === id);
    if (index === -1) {
      throw new Error('Account not found');
    }
    accounts.splice(index, 1);
  },

  async updateAccount(id: string, updates: Partial<Account>): Promise<Account> {
    const account = accounts.find((a) => a.id === id);
    if (!account) {
      throw new Error('Account not found');
    }

    Object.assign(account, updates, { updatedAt: new Date().toISOString() });
    return account;
  },
};

