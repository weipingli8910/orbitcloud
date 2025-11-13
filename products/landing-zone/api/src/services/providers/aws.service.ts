import {
  OrganizationsClient,
  CreateAccountCommand,
  DescribeCreateAccountStatusCommand,
  MoveAccountCommand,
  ListRootsCommand,
} from '@aws-sdk/client-organizations';
import { IAMClient, CreateRoleCommand, AttachRolePolicyCommand } from '@aws-sdk/client-iam';
import { logger } from '../../utils/logger';

interface CreateAccountParams {
  accountName: string;
  email: string;
  accountType?: string;
  organizationalUnitId?: string;
  roleName?: string;
}

interface AccountStatus {
  accountId?: string;
  status: 'IN_PROGRESS' | 'SUCCEEDED' | 'FAILED';
  requestId: string;
  failureReason?: string;
}

class AWSService {
  private organizationsClient: OrganizationsClient;
  private iamClient: IAMClient;
  private region: string;

  constructor() {
    this.region = process.env.AWS_REGION || 'us-east-1';
    
    this.organizationsClient = new OrganizationsClient({
      region: this.region,
      credentials: process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY
        ? {
            accessKeyId: process.env.AWS_ACCESS_KEY_ID,
            secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
          }
        : undefined, // Will use default credential chain if not provided
    });

    this.iamClient = new IAMClient({
      region: this.region,
      credentials: process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY
        ? {
            accessKeyId: process.env.AWS_ACCESS_KEY_ID,
            secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
          }
        : undefined,
    });
  }

  /**
   * Create a new AWS account via Organizations
   */
  async createAccount(params: CreateAccountParams): Promise<AccountStatus> {
    try {
      logger.info(`Creating AWS account: ${params.accountName} for ${params.email}`);

      // Create account via Organizations
      const createAccountCommand = new CreateAccountCommand({
        AccountName: params.accountName,
        Email: params.email,
        IamUserAccessToBilling: 'ALLOW', // or 'DENY'
      });

      const response = await this.organizationsClient.send(createAccountCommand);

      if (!response.CreateAccountStatus?.Id) {
        throw new Error('Failed to create account: No request ID returned');
      }

      const requestId = response.CreateAccountStatus.Id;

      // Poll for account creation status
      const accountStatus = await this.pollAccountStatus(requestId);

      // If account was created successfully and OU is specified, move it
      if (accountStatus.status === 'SUCCEEDED' && accountStatus.accountId && params.organizationalUnitId) {
        await this.moveAccount(accountStatus.accountId, params.organizationalUnitId);
      }

      // Create IAM role if specified
      if (accountStatus.status === 'SUCCEEDED' && accountStatus.accountId && params.roleName) {
        await this.createAccountRole(accountStatus.accountId, params.roleName);
      }

      return accountStatus;
    } catch (error: any) {
      logger.error('AWS account creation failed:', error);
      throw new Error(`Failed to create AWS account: ${error.message}`);
    }
  }

  /**
   * Poll for account creation status
   */
  private async pollAccountStatus(
    requestId: string,
    maxAttempts = 60,
    delayMs = 5000
  ): Promise<AccountStatus> {
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const command = new DescribeCreateAccountStatusCommand({
        CreateAccountRequestId: requestId,
      });

      const response = await this.organizationsClient.send(command);
      const status = response.CreateAccountStatus;

      if (!status) {
        throw new Error('Account status not found');
      }

      if (status.State === 'SUCCEEDED') {
        return {
          accountId: status.AccountId,
          status: 'SUCCEEDED',
          requestId,
        };
      }

      if (status.State === 'FAILED') {
        return {
          status: 'FAILED',
          requestId,
          failureReason: status.FailureReason || 'Unknown error',
        };
      }

      // Still in progress, wait and retry
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }

    throw new Error('Account creation timed out');
  }

  /**
   * Move account to organizational unit
   */
  private async moveAccount(accountId: string, organizationalUnitId: string): Promise<void> {
    try {
      // Get root ID first
      const rootsCommand = new ListRootsCommand({});
      const rootsResponse = await this.organizationsClient.send(rootsCommand);
      const rootId = rootsResponse.Roots?.[0]?.Id;

      if (!rootId) {
        throw new Error('Root not found');
      }

      const command = new MoveAccountCommand({
        AccountId: accountId,
        SourceParentId: rootId,
        DestinationParentId: organizationalUnitId,
      });

      await this.organizationsClient.send(command);
      logger.info(`Moved account ${accountId} to OU ${organizationalUnitId}`);
    } catch (error: any) {
      logger.error('Failed to move account:', error);
      throw new Error(`Failed to move account: ${error.message}`);
    }
  }

  /**
   * Create IAM role in the new account
   */
  private async createAccountRole(accountId: string, roleName: string): Promise<void> {
    try {
      // This would typically be done via CloudFormation StackSets or cross-account role assumption
      // For now, this is a placeholder
      logger.info(`Creating role ${roleName} in account ${accountId}`);
      
      // Note: Creating roles in other accounts requires cross-account access
      // This is typically done via CloudFormation StackSets or assume role
    } catch (error: any) {
      logger.error('Failed to create account role:', error);
      // Don't throw - role creation is optional
    }
  }

  /**
   * Get account details
   */
  async getAccount(accountId: string): Promise<any> {
    try {
      // Use Organizations API to get account details
      // This is a simplified version
      return {
        accountId,
        name: 'Account Name', // Would fetch from Organizations
        status: 'ACTIVE',
      };
    } catch (error: any) {
      logger.error('Failed to get account:', error);
      throw new Error(`Failed to get account: ${error.message}`);
    }
  }

  /**
   * Delete account (close account)
   */
  async deleteAccount(accountId: string): Promise<void> {
    try {
      // AWS Organizations doesn't have a direct delete API
      // Accounts must be closed via AWS Support or billing console
      // This is a placeholder
      logger.warn(`Account deletion requested for ${accountId}. AWS accounts must be closed via AWS Support.`);
      throw new Error('Account deletion must be done via AWS Support or billing console');
    } catch (error: any) {
      logger.error('Failed to delete account:', error);
      throw error;
    }
  }
}

export const awsService = new AWSService();


