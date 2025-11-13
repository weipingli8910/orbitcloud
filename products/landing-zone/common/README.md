# Landing Zone Common Components

This directory contains shared components, utilities, and best practices that apply across all cloud providers (AWS, Azure, GCP).

## Structure

```
common/
├── README.md
├── docs/
│   ├── best-practices.md
│   ├── security-standards.md
│   └── compliance-frameworks.md
├── scripts/
│   └── validation/
└── templates/
    └── terraform/
```

## Best Practices

### Security
- Least privilege access
- Encryption at rest and in transit
- Network segmentation
- Regular security audits
- MFA enforcement

### Governance
- Consistent naming conventions
- Mandatory tagging/labeling
- Cost allocation
- Resource limits
- Region restrictions

### Operations
- Infrastructure as Code
- Automated provisioning
- Centralized logging
- Monitoring and alerting
- Disaster recovery

## Compliance Frameworks

The landing zone supports:
- SOC 2
- PCI-DSS
- HIPAA
- GDPR
- ISO 27001

## Cross-Cloud Mapping

| Concept | AWS | Azure | GCP |
|---------|-----|-------|-----|
| Organization | Organizations | Management Groups | Organization |
| Account/Subscription | Account | Subscription | Project |
| Organizational Unit | OU | Management Group | Folder |
| Policy | SCP | Policy | Organization Policy |
| IAM | IAM | RBAC | IAM |
| Logging | CloudTrail | Activity Log | Cloud Audit Logs |
| Security | Security Hub | Security Center | Security Command Center |

