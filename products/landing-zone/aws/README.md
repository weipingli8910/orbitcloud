# AWS Landing Zone

A comprehensive, production-ready AWS Landing Zone design that enables secure, automated account provisioning with governance, security, and operational best practices.

## Architecture Overview

This landing zone implements a multi-account AWS environment following AWS Well-Architected Framework principles:

### Account Structure

1. **Management Account** (Root)
   - Centralized billing and account management
   - AWS Organizations configuration
   - Service Control Policies (SCPs)
   - Account Factory for provisioning

2. **Security Account**
   - Centralized security services
   - AWS Security Hub
   - Amazon GuardDuty
   - AWS Config aggregator
   - Centralized logging (CloudTrail, VPC Flow Logs)

3. **Shared Services Account**
   - Shared networking resources
   - DNS services (Route 53)
   - Shared CI/CD pipelines
   - Common tooling and services

4. **Workload Accounts**
   - Application environments (Dev, Staging, Prod)
   - Isolated by environment and workload
   - Automated provisioning via Account Factory

## Directory Structure

```
aws/
├── README.md
├── terraform/
│   ├── management-account/      # Management account baseline
│   ├── security-account/         # Security account setup
│   ├── account-factory/         # Account provisioning automation
│   ├── modules/
│   │   ├── security-baseline/    # Security baseline module
│   │   ├── network/              # Network module
│   │   └── scps/                 # Service Control Policies
│   └── workload-accounts/       # Workload account templates
└── scripts/
    ├── provision-account.sh
    └── setup-landing-zone.sh
```

## Prerequisites

- AWS CLI configured with appropriate credentials
- Terraform >= 1.0
- Python 3.8+ (for automation scripts)
- jq (for JSON processing)
- AWS Organizations enabled in Management account

## Quick Start

### 1. Initial Setup

```bash
cd terraform/management-account
terraform init
terraform plan
terraform apply
```

### 2. Provision a New Account

```bash
./scripts/provision-account.sh \
  --account-name "dev-workload-01" \
  --email "dev-workload-01@example.com" \
  --account-type "workload" \
  --api-endpoint "https://xxxxx.execute-api.us-east-1.amazonaws.com/prod"
```

## Key Features

- **Automated Account Provisioning**: Streamlined account creation with baseline configurations
- **Security Baseline**: Pre-configured security controls, guardrails, and compliance checks
- **Network Architecture**: Hub-and-spoke or mesh networking with centralized connectivity
- **Centralized Logging**: All logs aggregated to Security account
- **Compliance & Governance**: SCPs, Config rules, and automated remediation
- **Cost Management**: Centralized billing and cost allocation tags

## Components

### Account Provisioning

The account provisioning system uses AWS Organizations API. Each new account receives:

- Pre-configured IAM roles (OrganizationAccountAccessRole, SecurityAuditRole)
- Security baseline configurations
- Network connectivity (if required)
- Logging and monitoring setup
- Cost allocation tags

### Security Baseline

- **CloudTrail**: Log all API calls for audit and security analysis
- **AWS Config**: Continuous compliance monitoring and configuration tracking
- **GuardDuty**: Threat detection and security monitoring
- **Security Hub**: Centralized security findings and compliance status
- **VPC Flow Logs**: Network traffic analysis and security monitoring

### Network Architecture

- **Hub-and-Spoke**: Centralized connectivity through Shared Services
- **Transit Gateway**: Inter-account connectivity
- **VPC**: Isolated network environments per account
- **VPN/Direct Connect**: On-premises connectivity

## Security Considerations

- All accounts use least-privilege IAM policies
- MFA required for root accounts
- SCPs prevent disabling security services
- Encryption at rest and in transit
- Network segmentation and isolation
- Regular security audits and access reviews

## Cost Optimization

- Centralized billing and cost allocation
- Automated cost anomaly detection
- Resource tagging strategy
- Reserved Instance management
- Cost optimization recommendations

## Compliance

- SOC 2, PCI-DSS, HIPAA ready architecture
- Automated compliance checks via AWS Config
- Audit trails via CloudTrail
- Data residency controls
- Encryption standards

## Documentation

- [Architecture Details](../../../docs/architecture-aws.md)
- [Provisioning Guide](../../../docs/provisioning-guide-aws.md)
- [Security Baseline](../../../docs/security-baseline-aws.md)

