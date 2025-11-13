# Azure Landing Zone

A comprehensive, production-ready Azure Landing Zone design that enables secure, automated subscription provisioning with governance, security, and operational best practices.

## Architecture Overview

This landing zone implements a multi-subscription Azure environment following Azure Well-Architected Framework principles:

### Subscription Structure

1. **Management Group Root**
   - Centralized billing and subscription management
   - Azure Policy definitions and assignments
   - Management group hierarchy
   - Subscription Factory for provisioning

2. **Security Subscription**
   - Centralized security services
   - Azure Security Center
   - Azure Sentinel
   - Azure Policy compliance
   - Centralized logging (Log Analytics)

3. **Shared Services Subscription**
   - Shared networking resources
   - DNS services (Azure DNS)
   - Shared CI/CD pipelines
   - Common tooling and services

4. **Workload Subscriptions**
   - Application environments (Dev, Staging, Prod)
   - Isolated by environment and workload
   - Automated provisioning via Subscription Factory

## Key Features

- **Automated Subscription Provisioning**: Streamlined subscription creation with baseline configurations
- **Security Baseline**: Pre-configured security controls, policies, and compliance checks
- **Network Architecture**: Hub-and-spoke networking with Azure Virtual WAN or Hub VNet
- **Centralized Logging**: All logs aggregated to Log Analytics workspace
- **Compliance & Governance**: Azure Policy, Blueprints, and automated remediation
- **Cost Management**: Cost management and budgets

## Directory Structure

```
azure/
├── README.md
├── terraform/
│   ├── management-group/        # Management group setup
│   ├── security-subscription/   # Security subscription setup
│   ├── subscription-factory/   # Subscription provisioning automation
│   ├── modules/
│   │   ├── policy-definitions/  # Azure Policy definitions
│   │   ├── security-baseline/  # Security baseline module
│   │   └── network/            # Network module
│   └── workload-subscriptions/ # Workload subscription templates
├── scripts/
│   ├── provision-subscription.sh
│   └── setup-landing-zone.sh
└── docs/
    ├── architecture.md
    ├── provisioning-guide.md
    └── security-baseline.md
```

## Prerequisites

- Azure CLI configured with appropriate credentials
- Terraform >= 1.0
- Azure subscription with Owner permissions
- Python 3.8+ (for automation scripts)
- jq (for JSON processing)

## Quick Start

### 1. Initial Setup

```bash
cd terraform/management-group
terraform init
terraform plan
terraform apply
```

### 2. Provision a New Subscription

```bash
./scripts/provision-subscription.sh \
  --subscription-name "dev-workload-01" \
  --billing-account-id "xxxxx" \
  --management-group-id "mg-xxxxx"
```

## Components

### Subscription Provisioning

The subscription provisioning system uses Azure Management Groups and REST API. Each new subscription receives:

- Pre-configured RBAC roles
- Security baseline configurations
- Network connectivity (if required)
- Logging and monitoring setup
- Cost allocation tags

### Security Baseline

- **Azure Policy**: Compliance monitoring and enforcement
- **Azure Security Center**: Threat detection and security recommendations
- **Azure Sentinel**: SIEM and security analytics
- **Log Analytics**: Centralized logging
- **Network Security Groups**: Network security rules

### Network Architecture

- **Hub-and-Spoke**: Centralized connectivity through Hub VNet
- **Virtual WAN**: Global network connectivity
- **VNet**: Isolated network environments per subscription
- **VPN/ExpressRoute**: On-premises connectivity

## Security Considerations

- All subscriptions use least-privilege RBAC
- MFA required for administrative access
- Policies prevent disabling security services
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
- Automated compliance checks via Azure Policy
- Audit trails via Activity Log
- Data residency controls
- Encryption standards

