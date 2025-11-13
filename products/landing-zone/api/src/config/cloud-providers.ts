/**
 * Cloud Provider Configuration
 * 
 * This file contains configuration and helper functions for cloud provider integrations
 */

export interface CloudProviderConfig {
  aws: {
    region: string;
    accessKeyId?: string;
    secretAccessKey?: string;
    organizationalUnitId?: string;
  };
  azure: {
    tenantId?: string;
    clientId?: string;
    clientSecret?: string;
    subscriptionId?: string;
    billingAccountId?: string;
    managementGroupId?: string;
  };
  gcp: {
    projectId?: string;
    organizationId?: string;
    serviceAccountKey?: string;
  };
}

export function getCloudProviderConfig(): CloudProviderConfig {
  return {
    aws: {
      region: process.env.AWS_REGION || 'us-east-1',
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      organizationalUnitId: process.env.AWS_ORGANIZATIONAL_UNIT_ID,
    },
    azure: {
      tenantId: process.env.AZURE_TENANT_ID,
      clientId: process.env.AZURE_CLIENT_ID,
      clientSecret: process.env.AZURE_CLIENT_SECRET,
      subscriptionId: process.env.AZURE_SUBSCRIPTION_ID,
      billingAccountId: process.env.AZURE_BILLING_ACCOUNT_ID,
      managementGroupId: process.env.AZURE_MANAGEMENT_GROUP_ID,
    },
    gcp: {
      projectId: process.env.GCP_PROJECT_ID,
      organizationId: process.env.GCP_ORGANIZATION_ID,
      serviceAccountKey: process.env.GCP_SERVICE_ACCOUNT_KEY,
    },
  };
}

/**
 * Validate cloud provider credentials
 */
export function validateProviderCredentials(provider: 'aws' | 'azure' | 'gcp'): {
  valid: boolean;
  missing: string[];
} {
  const config = getCloudProviderConfig();
  const missing: string[] = [];

  switch (provider) {
    case 'aws':
      if (!config.aws.accessKeyId) missing.push('AWS_ACCESS_KEY_ID');
      if (!config.aws.secretAccessKey) missing.push('AWS_SECRET_ACCESS_KEY');
      break;

    case 'azure':
      if (!config.azure.tenantId) missing.push('AZURE_TENANT_ID');
      if (!config.azure.clientId) missing.push('AZURE_CLIENT_ID');
      if (!config.azure.clientSecret) missing.push('AZURE_CLIENT_SECRET');
      break;

    case 'gcp':
      if (!config.gcp.serviceAccountKey && !process.env.GOOGLE_APPLICATION_CREDENTIALS) {
        missing.push('GCP_SERVICE_ACCOUNT_KEY or GOOGLE_APPLICATION_CREDENTIALS');
      }
      break;
  }

  return {
    valid: missing.length === 0,
    missing,
  };
}

