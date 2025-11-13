# Security Baseline Documentation

This document describes the security baseline that is automatically applied to all accounts in the landing zone.

## Overview

The security baseline ensures that all accounts have consistent security controls, monitoring, and compliance capabilities. This baseline is automatically applied during account provisioning.

## Components

### 1. CloudTrail

**Purpose**: Log all API calls for audit and security analysis

**Configuration**:
- Multi-region trail enabled
- Global service events included
- Log file validation enabled
- Centralized logging to Security account S3 bucket
- Encryption with KMS (optional)

**Retention**: 90 days (configurable)

**Access**: Logs stored in Security account, accessible via IAM roles

### 2. AWS Config

**Purpose**: Continuous compliance monitoring and configuration tracking

**Configuration**:
- All supported resource types recorded
- Global resource types included
- Configuration history maintained
- Compliance rules evaluated
- Aggregated to Security account

**Delivery Channel**: S3 bucket in Security account

**Frequency**: Configuration snapshots delivered every 24 hours

### 3. GuardDuty

**Purpose**: Threat detection and security monitoring

**Configuration**:
- Enabled in all regions
- Finding publishing frequency: 15 minutes
- Organization-wide management from Security account
- Threat intelligence feeds enabled

**Findings**: Centralized in Security account Security Hub

### 4. Security Hub

**Purpose**: Centralized security findings and compliance status

**Configuration**:
- Default security standards enabled (CIS, PCI-DSS, etc.)
- Findings aggregated from GuardDuty, Config, and other services
- Organization-wide aggregation to Security account
- Automated compliance checks

**Standards**:
- CIS AWS Foundations Benchmark
- PCI-DSS
- AWS Foundational Security Best Practices

### 5. VPC Flow Logs

**Purpose**: Network traffic analysis and security monitoring

**Configuration**:
- All traffic logged (ACCEPT and REJECT)
- Logs sent to S3 bucket in Security account
- IAM role for VPC Flow Logs service
- Log format: Default AWS format

**Use Cases**:
- Network forensics
- Security incident investigation
- Traffic pattern analysis
- Compliance reporting

### 6. IAM Roles

**Standard Roles Created**:

#### OrganizationAccountAccessRole
- **Purpose**: Allow Management account to access workload accounts
- **Permissions**: AdministratorAccess
- **Trust**: Management account root

#### SecurityAuditRole
- **Purpose**: Security team access for audits
- **Permissions**: SecurityAudit managed policy
- **Trust**: Security account

#### ReadOnlyRole (Optional)
- **Purpose**: Read-only access for monitoring
- **Permissions**: ReadOnlyAccess
- **Trust**: Monitoring account or Security account

## Service Control Policies (SCPs)

SCPs provide organization-level guardrails:

### Prevent Leaving Organization
- Accounts cannot leave the organization
- Prevents accidental or malicious account removal

### Prevent Disabling Security Services
- CloudTrail cannot be stopped or deleted
- AWS Config cannot be disabled
- GuardDuty cannot be deleted
- Security Hub cannot be disabled

### Require MFA
- Sensitive operations require MFA
- Exceptions for MFA setup operations
- Applies to all IAM users and roles

### Prevent Root Usage
- Root account cannot be used for operations
- Forces use of IAM users and roles
- Enables audit trail

### Region Restrictions
- Limits resource creation to approved regions
- Prevents accidental multi-region deployments
- Exceptions for global services (IAM, Route 53, CloudFront)

## Tag Policies

Mandatory tags enforced across all resources:

- **Environment**: dev, staging, prod, sandbox
- **Project**: Project or application name
- **ManagedBy**: Terraform, Manual, etc.
- **CostCenter**: Cost allocation code

## Compliance

### Continuous Compliance

- **AWS Config Rules**: Automated compliance checks
- **Security Hub**: Compliance standards monitoring
- **CloudTrail**: Audit trail for compliance
- **Tag Policies**: Tag compliance enforcement

### Compliance Frameworks Supported

- **SOC 2**: Security and availability controls
- **PCI-DSS**: Payment card industry compliance
- **HIPAA**: Healthcare data protection
- **GDPR**: Data privacy regulations
- **CIS**: Center for Internet Security benchmarks

## Monitoring and Alerting

### CloudWatch Alarms

Recommended alarms:

- **CloudTrail Logging**: Alert if CloudTrail stops logging
- **Config Recording**: Alert if Config stops recording
- **GuardDuty Findings**: Alert on high-severity findings
- **Security Hub Findings**: Alert on critical findings
- **Unauthorized API Calls**: Alert on denied API calls

### SNS Topics

- Security alerts sent to SNS topics
- Integration with email, Slack, PagerDuty
- Different severity levels

## Encryption

### Data at Rest

- **S3**: Server-side encryption (SSE-S3 or SSE-KMS)
- **EBS**: Encryption enabled by default
- **RDS**: Encryption at rest enabled
- **Secrets Manager**: Encrypted with KMS

### Data in Transit

- **TLS**: All connections use TLS 1.2+
- **VPN**: Encrypted VPN connections
- **API**: All API calls use HTTPS

## Access Control

### Least Privilege

- IAM policies follow least privilege principle
- Regular access reviews
- IAM Access Analyzer for access analysis

### MFA

- Required for console access
- Required for sensitive operations
- Enforced via SCPs

### Network Isolation

- VPCs isolated by default
- Security groups restrict access
- NACLs provide additional layer

## Incident Response

### Logging

- All security events logged
- Centralized log storage
- Long-term retention for compliance

### Forensics

- CloudTrail for API call analysis
- VPC Flow Logs for network analysis
- Config for configuration history
- GuardDuty for threat detection

### Response Procedures

1. **Detection**: Automated detection via GuardDuty, Security Hub
2. **Investigation**: Log analysis and forensics
3. **Containment**: Isolate affected resources
4. **Remediation**: Fix security issues
5. **Recovery**: Restore normal operations
6. **Lessons Learned**: Post-incident review

## Best Practices

1. **Enable All Services**: Ensure all security services are enabled
2. **Review Findings**: Regularly review Security Hub findings
3. **Update Policies**: Keep SCPs and policies up to date
4. **Test Controls**: Regularly test security controls
5. **Monitor Alerts**: Respond to security alerts promptly
6. **Access Reviews**: Conduct regular access reviews
7. **Compliance Audits**: Regular compliance audits

## Customization

The security baseline can be customized:

- **Additional Config Rules**: Add custom compliance rules
- **Custom SCPs**: Add organization-specific guardrails
- **Additional Roles**: Create custom IAM roles
- **Extended Logging**: Add additional logging sources

## Maintenance

### Regular Tasks

- Review Security Hub findings weekly
- Update Config rules monthly
- Review SCPs quarterly
- Conduct access reviews quarterly
- Update documentation as needed

### Updates

- Security baseline updates applied automatically
- Terraform modules updated and applied
- SCPs updated via Terraform
- Config rules updated as needed

## Support

For security questions or issues:

1. Review Security Hub findings
2. Check CloudWatch logs
3. Review CloudTrail logs
4. Consult AWS security documentation
5. Contact security team

