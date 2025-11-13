# Account Provisioning Guide

This guide explains how to provision new AWS accounts using the Landing Zone Account Factory.

## Prerequisites

Before provisioning an account, ensure:

1. AWS Organizations is set up in the Management account
2. Account Factory is deployed and configured
3. You have appropriate IAM permissions
4. Organizational Units (OUs) are created

## Provisioning Methods

### Method 1: Using the Provisioning Script

The easiest way to provision an account is using the provided script:

```bash
./scripts/provision-account.sh \
  --account-name "dev-workload-01" \
  --email "dev-workload-01@example.com" \
  --account-type "workload" \
  --api-endpoint "https://xxxxx.execute-api.us-east-1.amazonaws.com/prod"
```

**Parameters:**
- `--account-name`: Unique name for the account
- `--email`: Email address for the account (must be unique)
- `--account-type`: Type of account (security, shared-services, workload, sandbox)
- `--api-endpoint`: API Gateway endpoint URL
- `--ou-id`: Optional OU ID (defaults based on account type)

### Method 2: Using AWS CLI

You can also call the API directly using AWS CLI:

```bash
aws apigateway invoke \
  --rest-api-id <api-id> \
  --resource-id <resource-id> \
  --http-method POST \
  --body '{
    "account_name": "dev-workload-01",
    "email": "dev-workload-01@example.com",
    "account_type": "workload"
  }'
```

### Method 3: Using Terraform

For infrastructure as code, use the workload account template:

```hcl
module "workload_account" {
  source = "./terraform/workload-accounts"

  account_name                  = "dev-workload-01"
  environment                   = "dev"
  centralized_cloudtrail_bucket = "my-org-cloudtrail-centralized-123456789"
  config_bucket_name           = "my-org-config-123456789"
  # ... other variables
}
```

## Account Types

### Security Account

Security accounts are for centralized security services:

- Centralized logging
- Security monitoring
- Compliance management

**OU**: Security

### Shared Services Account

Shared services accounts provide common infrastructure:

- Networking (Transit Gateway)
- DNS (Route 53)
- CI/CD pipelines

**OU**: SharedServices

### Workload Account

Workload accounts are for application environments:

- Dev, Staging, Production
- Application resources
- Isolated environments

**OU**: Workloads

### Sandbox Account

Sandbox accounts are for experimentation:

- Testing new services
- Learning and development
- Temporary projects

**OU**: Sandbox

## Account Naming Convention

Follow this naming convention:

```
<environment>-<workload>-<number>
```

Examples:
- `dev-workload-01`
- `staging-app-01`
- `prod-database-01`
- `sandbox-test-01`

## Email Requirements

- Must be unique across all AWS accounts
- Must be a valid email address
- Should follow account naming convention
- Example: `dev-workload-01@example.com`

## Post-Provisioning Steps

After an account is provisioned:

1. **Access the Account**
   ```bash
   aws sts assume-role \
     --role-arn arn:aws:iam::<account-id>:role/OrganizationAccountAccessRole \
     --role-session-name session
   ```

2. **Verify Security Baseline**
   - Check CloudTrail is enabled
   - Verify AWS Config is running
   - Confirm GuardDuty is active
   - Check Security Hub findings

3. **Set Up Network** (if needed)
   ```bash
   cd terraform/workload-accounts
   terraform init
   terraform apply
   ```

4. **Configure Access**
   - Set up IAM users/groups
   - Configure SSO (if using)
   - Set up MFA

5. **Apply Cost Tags**
   - Ensure mandatory tags are applied
   - Set up cost allocation tags
   - Configure budgets

## Troubleshooting

### Account Creation Fails

**Issue**: Account creation returns an error

**Solutions**:
- Check email is unique
- Verify account name is unique
- Ensure you have Organizations permissions
- Check CloudWatch logs for Lambda errors

### Baseline Configuration Fails

**Issue**: Security baseline not applied

**Solutions**:
- Wait a few minutes for account to be fully ready
- Check IAM role creation in target account
- Verify cross-account permissions
- Review CloudWatch logs

### Network Setup Fails

**Issue**: VPC creation fails

**Solutions**:
- Check CIDR blocks don't overlap
- Verify availability zones are correct
- Ensure sufficient service quotas
- Check SCPs allow VPC creation

## Account Limits

AWS Organizations has the following limits:

- **Accounts per Organization**: 1,000 (can request increase)
- **OUs per Organization**: 1,000
- **SCPs per Organization**: 1,000
- **Account creation rate**: ~5 accounts per minute

## Best Practices

1. **Use Descriptive Names**: Account names should clearly indicate purpose
2. **Follow Naming Convention**: Consistent naming helps with management
3. **Tag Resources**: Apply mandatory tags immediately
4. **Review Security Baseline**: Verify all security services are enabled
5. **Set Up Monitoring**: Configure CloudWatch alarms
6. **Document Changes**: Keep track of account configurations
7. **Regular Audits**: Review account usage and access regularly

## Account Decommissioning

To decommission an account:

1. **Backup Data**: Ensure all data is backed up
2. **Terminate Resources**: Remove all resources
3. **Remove from Organization**: Move account to root OU
4. **Close Account**: Contact AWS Support to close account

**Note**: Account closure is permanent and cannot be undone.

## Support

For issues or questions:

1. Check CloudWatch logs for errors
2. Review Terraform state files
3. Consult AWS Organizations documentation
4. Contact your AWS administrator

