import { SubscriptionClient } from '@azure/arm-subscriptions';
import { ResourceManagementClient } from '@azure/arm-resources';
import { DefaultAzureCredential, ClientSecretCredential } from '@azure/identity';
import { logger } from '../../utils/logger';

interface CreateSubscriptionParams {
  subscriptionName: string;
  billingAccountId?: string;
  managementGroupId?: string;
  offerType?: string;
}

interface SubscriptionStatus {
  subscriptionId?: string;
  status: 'pending' | 'active' | 'failed';
  displayName: string;
  error?: string;
}

class AzureService {
  private subscriptionClient: SubscriptionClient;
  private resourceClient: ResourceManagementClient;
  private credential: DefaultAzureCredential | ClientSecretCredential;

  constructor() {
    // Use service principal if credentials are provided, otherwise use DefaultAzureCredential
    if (
      process.env.AZURE_CLIENT_ID &&
      process.env.AZURE_CLIENT_SECRET &&
      process.env.AZURE_TENANT_ID
    ) {
      this.credential = new ClientSecretCredential(
        process.env.AZURE_TENANT_ID,
        process.env.AZURE_CLIENT_ID,
        process.env.AZURE_CLIENT_SECRET
      );
    } else {
      this.credential = new DefaultAzureCredential();
    }

    const subscriptionId = process.env.AZURE_SUBSCRIPTION_ID || '';

    this.subscriptionClient = new SubscriptionClient(this.credential);
    this.resourceClient = new ResourceManagementClient(this.credential, subscriptionId);
  }

  /**
   * Create a new Azure subscription
   */
  async createSubscription(params: CreateSubscriptionParams): Promise<SubscriptionStatus> {
    try {
      logger.info(`Creating Azure subscription: ${params.subscriptionName}`);

      // Azure subscription creation requires enrollment account or billing account
      // This is a simplified version - actual implementation depends on your Azure setup

      if (!params.billingAccountId && !process.env.AZURE_BILLING_ACCOUNT_ID) {
        throw new Error('Billing account ID is required for subscription creation');
      }

      const billingAccountId = params.billingAccountId || process.env.AZURE_BILLING_ACCOUNT_ID!;

      // Create subscription using Billing API (requires specific permissions)
      // Note: This is a simplified example - actual implementation may vary
      const subscriptionAlias = `sub-${Date.now()}`;

      // For EA (Enterprise Agreement) accounts
      const createSubscriptionParams = {
        displayName: params.subscriptionName,
        billingScope: billingAccountId,
        workload: 'Production' as const,
      };

      // Create subscription
      const poller = await this.subscriptionClient.subscriptionAlias.beginCreate(
        subscriptionAlias,
        createSubscriptionParams
      );

      const result = await poller.pollUntilDone();

      const subscriptionId = result.subscriptionId;

      if (!subscriptionId) {
        throw new Error('Subscription creation failed: No subscription ID returned');
      }

      // Move to management group if specified
      if (params.managementGroupId) {
        await this.moveSubscriptionToManagementGroup(subscriptionId, params.managementGroupId);
      }

      return {
        subscriptionId,
        status: 'active',
        displayName: params.subscriptionName,
      };
    } catch (error: any) {
      logger.error('Azure subscription creation failed:', error);
      return {
        status: 'failed',
        displayName: params.subscriptionName,
        error: error.message,
      };
    }
  }

  /**
   * Move subscription to management group
   */
  private async moveSubscriptionToManagementGroup(
    subscriptionId: string,
    managementGroupId: string
  ): Promise<void> {
    try {
      // Move subscription to management group
      await this.subscriptionClient.subscriptions.beginMove(
        subscriptionId,
        {
          destination: `/providers/Microsoft.Management/managementGroups/${managementGroupId}`,
        }
      );

      logger.info(`Moved subscription ${subscriptionId} to management group ${managementGroupId}`);
    } catch (error: any) {
      logger.error('Failed to move subscription:', error);
      throw new Error(`Failed to move subscription: ${error.message}`);
    }
  }

  /**
   * Get subscription details
   */
  async getSubscription(subscriptionId: string): Promise<any> {
    try {
      const subscription = await this.subscriptionClient.subscriptions.get(subscriptionId);
      return {
        subscriptionId: subscription.subscriptionId,
        displayName: subscription.displayName,
        state: subscription.state,
        subscriptionPolicies: subscription.subscriptionPolicies,
      };
    } catch (error: any) {
      logger.error('Failed to get subscription:', error);
      throw new Error(`Failed to get subscription: ${error.message}`);
    }
  }

  /**
   * Cancel subscription
   */
  async cancelSubscription(subscriptionId: string): Promise<void> {
    try {
      // Azure subscriptions are cancelled, not deleted
      await this.subscriptionClient.subscriptions.cancel(subscriptionId);
      logger.info(`Cancelled subscription ${subscriptionId}`);
    } catch (error: any) {
      logger.error('Failed to cancel subscription:', error);
      throw new Error(`Failed to cancel subscription: ${error.message}`);
    }
  }

  /**
   * List subscriptions
   */
  async listSubscriptions(): Promise<any[]> {
    try {
      const subscriptions = [];
      const iterator = this.subscriptionClient.subscriptions.list();

      for await (const subscription of iterator) {
        subscriptions.push({
          subscriptionId: subscription.subscriptionId,
          displayName: subscription.displayName,
          state: subscription.state,
        });
      }

      return subscriptions;
    } catch (error: any) {
      logger.error('Failed to list subscriptions:', error);
      throw new Error(`Failed to list subscriptions: ${error.message}`);
    }
  }
}

export const azureService = new AzureService();


