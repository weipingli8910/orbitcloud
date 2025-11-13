# GCP Landing Zone

A comprehensive, production-ready GCP Landing Zone design that enables secure, automated project provisioning with governance, security, and operational best practices.

## Architecture Overview

This landing zone implements a multi-project GCP environment following Google Cloud Architecture Framework principles:

### Organization Structure

1. **Organization Root**
   - Centralized billing and project management
   - Organization policies
   - Folder hierarchy
   - Project Factory for provisioning

2. **Security Folder**
   - Centralized security services
   - Security Command Center
   - Cloud Asset Inventory
   - Centralized logging (Cloud Logging)

3. **Shared Services Folder**
   - Shared networking resources
   - DNS services (Cloud DNS)
   - Shared CI/CD pipelines
   - Common tooling and services

4. **Workload Folders**
   - Application environments (Dev, Staging, Prod)
   - Isolated by environment and workload
   - Automated provisioning via Project Factory

## Key Features

- **Automated Project Provisioning**: Streamlined project creation with baseline configurations
- **Security Baseline**: Pre-configured security controls, policies, and compliance checks
- **Network Architecture**: Shared VPC or VPC peering with centralized connectivity
- **Centralized Logging**: All logs aggregated to Cloud Logging
- **Compliance & Governance**: Organization policies, IAM, and automated remediation
- **Cost Management**: Billing accounts and budgets

## Directory Structure

```
gcp/
├── README.md
├── terraform/
│   ├── organization/            # Organization setup
│   ├── security-folder/        # Security folder setup
│   ├── project-factory/        # Project provisioning automation
│   ├── modules/
│   │   ├── organization-policies/  # Organization policy definitions
│   │   ├── security-baseline/     # Security baseline module
│   │   └── network/              # Network module
│   └── workload-projects/       # Workload project templates
├── scripts/
│   ├── provision-project.sh
│   └── setup-landing-zone.sh
└── docs/
    ├── architecture.md
    ├── provisioning-guide.md
    └── security-baseline.md
```

## Prerequisites

- gcloud CLI configured with appropriate credentials
- Terraform >= 1.0
- GCP Organization with appropriate permissions
- Python 3.8+ (for automation scripts)
- jq (for JSON processing)

## Quick Start

### 1. Initial Setup

```bash
cd terraform/organization
terraform init
terraform plan
terraform apply
```

### 2. Provision a New Project

```bash
./scripts/provision-project.sh \
  --project-name "dev-workload-01" \
  --folder-id "folders/xxxxx" \
  --billing-account-id "xxxxx"
```

## Components

### Project Provisioning

The project provisioning system uses GCP Resource Manager API. Each new project receives:

- Pre-configured IAM roles
- Security baseline configurations
- Network connectivity (if required)
- Logging and monitoring setup
- Cost allocation labels

### Security Baseline

- **Organization Policies**: Compliance monitoring and enforcement
- **Security Command Center**: Threat detection and security recommendations
- **Cloud Asset Inventory**: Resource inventory and change tracking
- **Cloud Logging**: Centralized logging
- **VPC Firewall Rules**: Network security rules

### Network Architecture

- **Shared VPC**: Centralized network management
- **VPC Peering**: Inter-project connectivity
- **Cloud VPN/Interconnect**: On-premises connectivity
- **VPC**: Isolated network environments per project

## Security Considerations

- All projects use least-privilege IAM
- MFA required for administrative access
- Organization policies prevent disabling security services
- Encryption at rest and in transit
- Network segmentation and isolation
- Regular security audits and access reviews

## Cost Optimization

- Centralized billing and cost allocation
- Automated cost anomaly detection
- Resource labeling strategy
- Committed use discounts
- Cost optimization recommendations

## Compliance

- SOC 2, PCI-DSS, HIPAA ready architecture
- Automated compliance checks via Organization Policies
- Audit trails via Cloud Audit Logs
- Data residency controls
- Encryption standards

