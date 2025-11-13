# OrbitCloud Project Structure

## Overview

OrbitCloud is a multi-cloud platform providing enterprise-grade solutions. The current implementation focuses on the **Landing Zone** product, which supports AWS, Azure, and GCP.

## Directory Structure

```
orbitcloud/
├── README.md                          # Main project documentation
├── PROJECT_STRUCTURE.md               # This file
├── Makefile                           # Build automation (multi-cloud)
├── requirements.txt                   # Python dependencies
├── .gitignore                         # Git ignore rules
│
├── products/                          # OrbitCloud products
│   └── landing-zone/                 # Landing Zone product
│       ├── aws/                      # AWS implementation
│       │   ├── README.md
│       │   ├── terraform/
│       │   │   ├── management-account/
│       │   │   ├── security-account/
│       │   │   ├── account-factory/
│       │   │   ├── workload-accounts/
│       │   │   └── modules/
│       │   │       ├── scps/
│       │   │       ├── security-baseline/
│       │   │       └── network/
│       │   └── scripts/
│       │
│       ├── azure/                    # Azure implementation
│       │   ├── README.md
│       │   ├── terraform/
│       │   │   ├── management-group/
│       │   │   ├── security-subscription/
│       │   │   ├── subscription-factory/
│       │   │   └── modules/
│       │   │       ├── policy-definitions/
│       │   │       ├── security-baseline/
│       │   │       └── network/
│       │   └── scripts/
│       │
│       ├── gcp/                      # GCP implementation
│       │   ├── README.md
│       │   ├── terraform/
│       │   │   ├── organization/
│       │   │   ├── security-folder/
│       │   │   ├── project-factory/
│       │   │   └── modules/
│       │   │       ├── organization-policies/
│       │   │       ├── security-baseline/
│       │   │       └── network/
│       │   └── scripts/
│       │
│       └── common/                   # Shared components
│           ├── README.md
│           ├── docs/
│           └── templates/
│
├── docs/                              # Product documentation
│   ├── landing-zone-overview.md
│   ├── architecture.md (AWS)
│   ├── provisioning-guide.md (AWS)
│   └── security-baseline.md (AWS)
│
├── scripts/                           # Shared scripts
│   ├── provision-account.sh (AWS)
│   └── setup-landing-zone.sh (AWS)
│
└── shared/                            # Shared utilities (future)
```

## Cloud Provider Implementations

### AWS (`products/landing-zone/aws/`)

**Key Components:**
- Management Account: Organizations, OUs, SCPs
- Security Account: Centralized logging, Security Hub, GuardDuty
- Account Factory: Lambda + API Gateway for provisioning
- Modules: SCPs, Security Baseline, Network

**Key Services:**
- AWS Organizations
- Service Control Policies (SCPs)
- CloudTrail, Config, GuardDuty, Security Hub
- Lambda, API Gateway

### Azure (`products/landing-zone/azure/`)

**Key Components:**
- Management Group: Hierarchy, Policies
- Security Subscription: Log Analytics, Security Center, Sentinel
- Subscription Factory: Function App for provisioning
- Modules: Policy Definitions, Security Baseline, Network

**Key Services:**
- Management Groups
- Azure Policy
- Log Analytics, Security Center, Sentinel
- Azure Functions, API Management

### GCP (`products/landing-zone/gcp/`)

**Key Components:**
- Organization: Folders, Organization Policies
- Security Folder: Security Command Center, Cloud Asset Inventory
- Project Factory: Cloud Functions/Cloud Run for provisioning
- Modules: Organization Policies, Security Baseline, Network

**Key Services:**
- Cloud Resource Manager (Organizations, Folders)
- Organization Policies
- Security Command Center, Cloud Asset Inventory
- Cloud Functions, Cloud Run

## Common Patterns

### Provisioning Flow
1. User requests new account/subscription/project
2. Factory function/API creates resource
3. Resource moved to appropriate OU/Folder
4. Baseline configuration applied
5. Network setup (optional)
6. Tagging/Labeling applied

### Security Baseline
All implementations include:
- Audit logging (CloudTrail/Activity Log/Cloud Audit Logs)
- Compliance monitoring (Config/Policy/Organization Policies)
- Threat detection (GuardDuty/Security Center/Security Command Center)
- Centralized logging
- Encryption requirements

### Network Architecture
- Hub-and-spoke model
- Centralized connectivity
- VPC/VNet isolation
- On-premises connectivity support

## Adding New Products

To add a new product to OrbitCloud:

1. Create directory: `products/<product-name>/`
2. Add README.md with product overview
3. Follow established patterns
4. Update main README.md
5. Add to Makefile if needed

## Adding New Cloud Providers

To add a new cloud provider to Landing Zone:

1. Create directory: `products/landing-zone/<provider>/`
2. Implement core components:
   - Organization/Management setup
   - Security baseline
   - Provisioning automation
   - Network module
3. Create provider-specific README
4. Update common documentation
5. Add to Makefile

## Best Practices

1. **Consistency**: Follow established patterns across providers
2. **Documentation**: Keep README files updated
3. **Modularity**: Use Terraform modules for reusability
4. **Security**: Apply security baseline to all resources
5. **Automation**: Automate provisioning and configuration
6. **Testing**: Test in sandbox before production

## Future Enhancements

- Additional products (Cost Management, Security, etc.)
- Multi-cloud orchestration
- Unified dashboard
- Cross-cloud policies
- Advanced automation

