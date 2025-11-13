# Cloud Provider SDK Integration

This document describes the AWS, Azure, and GCP SDK integrations for account provisioning.

## Overview

The API includes full SDK integrations for:
- **AWS**: Account creation via Organizations API
- **Azure**: Subscription creation via Azure Management API
- **GCP**: Project creation via Resource Manager API

## AWS Integration

### Prerequisites

1. AWS Organizations enabled in your management account
2. IAM user or role with permissions:
   - `organizations:CreateAccount`
   - `organizations:DescribeCreateAccountStatus`
   - `organizations:MoveAccount`
   - `organizations:ListRoots`

### Configuration

```env
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_REGION=us-east-1
AWS_ORGANIZATIONAL_UNIT_ID=ou-xxxxx  # Optional
```

### Features

- Create AWS accounts via Organizations
- Poll for account creation status
- Move accounts to organizational units
- Create IAM roles in new accounts (via StackSets)

### Usage

```typescript
import { awsService } from './services/providers/aws.service';

const result = await awsService.createAccount({
  accountName: 'dev-workload-01',
  email: 'admin@example.com',
  accountType: 'workload',
  organizationalUnitId: 'ou-xxxxx', // Optional
  roleName: 'OrganizationAccountAccessRole', // Optional
});
```

## Azure Integration

### Prerequisites

1. Azure subscription with billing account access
2. Service principal with permissions:
   - `Microsoft.Subscription/subscriptions/write`
   - `Microsoft.Management/managementGroups/write`
   - `Microsoft.Billing/billingAccounts/read`

### Configuration

```env
AZURE_TENANT_ID=your-tenant-id
AZURE_CLIENT_ID=your-client-id
AZURE_CLIENT_SECRET=your-client-secret
AZURE_SUBSCRIPTION_ID=your-management-subscription-id
AZURE_BILLING_ACCOUNT_ID=/providers/Microsoft.Billing/billingAccounts/xxxxx
AZURE_MANAGEMENT_GROUP_ID=mg-xxxxx  # Optional
```

### Features

- Create Azure subscriptions
- Move subscriptions to management groups
- List and manage subscriptions
- Cancel subscriptions

### Usage

```typescript
import { azureService } from './services/providers/azure.service';

const result = await azureService.createSubscription({
  subscriptionName: 'dev-workload-01',
  billingAccountId: '/providers/Microsoft.Billing/billingAccounts/xxxxx',
  managementGroupId: 'mg-xxxxx', // Optional
  offerType: 'MS-AZR-0017P', // EA, Pay-As-You-Go, etc.
});
```

## GCP Integration

### Prerequisites

1. GCP Organization (for organization-level operations)
2. Service account with permissions:
   - `resourcemanager.projects.create`
   - `resourcemanager.projects.delete`
   - `resourcemanager.projects.get`
   - `resourcemanager.projects.list`
   - `serviceusage.services.enable`

### Configuration

```env
GCP_PROJECT_ID=your-default-project-id
GCP_ORGANIZATION_ID=123456789012  # Organization ID
GCP_SERVICE_ACCOUNT_KEY={"type":"service_account",...}  # JSON string
# OR
GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account-key.json
```

### Features

- Create GCP projects
- Generate valid project IDs
- Enable required APIs
- Set IAM policies
- List and manage projects
- Delete projects

### Usage

```typescript
import { gcpService } from './services/providers/gcp.service';

const result = await gcpService.createProject({
  projectName: 'dev-workload-01',
  projectId: 'dev-workload-01-123456', // Optional, auto-generated if not provided
  parent: 'organizations/123456789012', // Optional
  labels: { environment: 'dev', team: 'platform' },
});
```

## Error Handling

All provider services include comprehensive error handling:

- Validation errors (missing credentials, invalid parameters)
- API errors (permission denied, rate limits, etc.)
- Timeout errors (for long-running operations)
- Retry logic for transient failures

## Testing

### Mock Mode

If cloud provider credentials are not configured, the services will:
- Log warnings
- Return mock responses (for development)
- Allow frontend development without cloud access

### Real Mode

With proper credentials:
- Full SDK integration
- Actual account/subscription/project creation
- Real-time status updates

## Security Considerations

1. **Credentials Storage**: Never commit credentials to git
2. **IAM Permissions**: Use least-privilege principles
3. **Service Accounts**: Use service accounts with minimal permissions
4. **Secrets Management**: Consider using AWS Secrets Manager, Azure Key Vault, or GCP Secret Manager
5. **Audit Logging**: All operations are logged for audit purposes

## Rate Limits

Be aware of cloud provider rate limits:

- **AWS**: Organizations API has rate limits
- **Azure**: Subscription creation is rate-limited
- **GCP**: Project creation has quotas

Implement retry logic and exponential backoff for production use.

## Next Steps

1. Set up cloud provider credentials
2. Test account provisioning for each provider
3. Configure organizational units/management groups/folders
4. Set up IAM roles and policies
5. Enable required APIs (GCP)
6. Test end-to-end provisioning flow

