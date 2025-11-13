# OrbitCloud Landing Zone - Quick Start

This guide will help you get started with OrbitCloud Landing Zone for your chosen cloud provider.

## Choose Your Cloud Provider

OrbitCloud Landing Zone supports:
- **AWS**: Multi-account architecture with Organizations
- **Azure**: Multi-subscription architecture with Management Groups
- **GCP**: Multi-project architecture with Organization hierarchy

## Prerequisites

### Common Prerequisites
- Terraform >= 1.0
- Python 3.8+
- jq
- Git

### AWS Prerequisites
- AWS CLI configured
- AWS account with Organizations enabled
- Appropriate IAM permissions

### Azure Prerequisites
- Azure CLI configured
- Azure subscription with Owner permissions
- Billing account access

### GCP Prerequisites
- gcloud CLI configured
- GCP Organization
- Billing account access

## Quick Start by Provider

### AWS Landing Zone

```bash
cd products/landing-zone/aws/terraform/management-account

# Configure
cp terraform.tfvars.example terraform.tfvars
# Edit terraform.tfvars with your values

# Initialize and apply
terraform init
terraform plan
terraform apply

# Deploy Account Factory
cd ../account-factory
terraform init
terraform apply

# Provision test account
../../scripts/provision-account.sh \
  --account-name "test-account" \
  --email "test@example.com" \
  --api-endpoint "<api-endpoint>"
```

### Azure Landing Zone

```bash
cd products/landing-zone/azure/terraform/management-group

# Configure
# Edit main.tf with your organization_name and location

# Initialize and apply
terraform init
terraform plan
terraform apply

# Deploy Subscription Factory
cd ../subscription-factory
terraform init
terraform apply

# Note: Subscription provisioning requires billing account ID
```

### GCP Landing Zone

```bash
cd products/landing-zone/gcp/terraform/organization

# Configure
# Edit main.tf with your organization_id and project_id

# Initialize and apply
terraform init
terraform plan
terraform apply

# Deploy Project Factory
cd ../project-factory
terraform init
terraform apply

# Provision test project
# Use the Cloud Function URL to provision projects
```

## Using Make Commands

For convenience, use the provided Makefile:

```bash
# AWS
make aws-init
make aws-plan
make aws-apply

# Azure
make azure-init
make azure-plan
make azure-apply

# GCP
make gcp-init
make gcp-plan
make gcp-apply

# Validation
make validate
make format
```

## Next Steps

1. **Review Documentation**: Check provider-specific README files
2. **Deploy Security Layer**: Set up centralized security and logging
3. **Test Provisioning**: Create test accounts/subscriptions/projects
4. **Configure Network**: Set up networking if needed
5. **Set Up Monitoring**: Configure alerts and dashboards

## Getting Help

- Review provider-specific documentation in `products/landing-zone/<provider>/README.md`
- Check architecture documentation in `docs/`
- Review common components in `products/landing-zone/common/`

## Production Checklist

Before going to production:

- [ ] Review and customize policies/SCPs
- [ ] Set up proper backup strategy
- [ ] Configure monitoring and alerting
- [ ] Set up cost budgets
- [ ] Review security baseline
- [ ] Test disaster recovery procedures
- [ ] Document runbooks
- [ ] Train team on provisioning
- [ ] Set up change management process

