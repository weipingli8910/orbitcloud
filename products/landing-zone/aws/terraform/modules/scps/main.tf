terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

# SCP: Prevent leaving AWS Organizations
resource "aws_organizations_policy" "prevent_leave_org" {
  name        = "PreventLeavingOrganization"
  description = "Prevents accounts from leaving the organization"
  type        = "SERVICE_CONTROL_POLICY"

  content = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Deny"
        Action = [
          "organizations:LeaveOrganization"
        ]
        Resource = "*"
      }
    ]
  })
}

# SCP: Prevent disabling CloudTrail
resource "aws_organizations_policy" "prevent_disable_cloudtrail" {
  name        = "PreventDisableCloudTrail"
  description = "Prevents disabling or deleting CloudTrail"
  type        = "SERVICE_CONTROL_POLICY"

  content = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Deny"
        Action = [
          "cloudtrail:StopLogging",
          "cloudtrail:DeleteTrail"
        ]
        Resource = "*"
      }
    ]
  })
}

# SCP: Prevent disabling Config
resource "aws_organizations_policy" "prevent_disable_config" {
  name        = "PreventDisableConfig"
  description = "Prevents disabling or deleting AWS Config"
  type        = "SERVICE_CONTROL_POLICY"

  content = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Deny"
        Action = [
          "config:StopConfigurationRecorder",
          "config:DeleteConfigurationRecorder",
          "config:DeleteDeliveryChannel"
        ]
        Resource = "*"
      }
    ]
  })
}

# SCP: Prevent disabling GuardDuty
resource "aws_organizations_policy" "prevent_disable_guardduty" {
  name        = "PreventDisableGuardDuty"
  description = "Prevents disabling or deleting GuardDuty"
  type        = "SERVICE_CONTROL_POLICY"

  content = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Deny"
        Action = [
          "guardduty:DeleteDetector",
          "guardduty:DeleteMembers",
          "guardduty:DisassociateMembers"
        ]
        Resource = "*"
      }
    ]
  })
}

# SCP: Require MFA for sensitive operations
resource "aws_organizations_policy" "require_mfa" {
  name        = "RequireMFA"
  description = "Requires MFA for sensitive operations"
  type        = "SERVICE_CONTROL_POLICY"

  content = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid    = "DenyAllExceptListedIfNoMFA"
        Effect = "Deny"
        NotAction = [
          "iam:CreateVirtualMFADevice",
          "iam:EnableMFADevice",
          "iam:GetUser",
          "iam:ListMFADevices",
          "iam:ListVirtualMFADevices",
          "iam:ResyncMFADevice",
          "sts:GetSessionToken"
        ]
        Resource = "*"
        Condition = {
          BoolIfExists = {
            "aws:MultiFactorAuthPresent" = "false"
          }
        }
      }
    ]
  })
}

# SCP: Prevent root account usage
resource "aws_organizations_policy" "prevent_root_usage" {
  name        = "PreventRootUsage"
  description = "Prevents root account from being used for operations"
  type        = "SERVICE_CONTROL_POLICY"

  content = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Deny"
        Action = "*"
        Resource = "*"
        Condition = {
          StringLike = {
            "aws:PrincipalArn" = "arn:aws:iam::*:root"
          }
        }
      }
    ]
  })
}

# SCP: Restrict regions (example: allow only specific regions)
resource "aws_organizations_policy" "restrict_regions" {
  name        = "RestrictRegions"
  description = "Restricts resource creation to approved regions"
  type        = "SERVICE_CONTROL_POLICY"

  content = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Deny"
        Action = "*"
        Resource = "*"
        Condition = {
          StringNotEquals = {
            "aws:RequestedRegion" = [
              "us-east-1",
              "us-west-2",
              "eu-west-1"
            ]
          }
        }
      },
      {
        Effect = "Allow"
        Action = [
          "iam:*",
          "organizations:*",
          "route53:*",
          "cloudfront:*"
        ]
        Resource = "*"
      }
    ]
  })
}

# Attach SCPs to root (applies to all accounts)
resource "aws_organizations_policy_attachment" "prevent_leave_org" {
  policy_id = aws_organizations_policy.prevent_leave_org.id
  target_id = var.root_id
}

resource "aws_organizations_policy_attachment" "prevent_disable_cloudtrail" {
  policy_id = aws_organizations_policy.prevent_disable_cloudtrail.id
  target_id = var.root_id
}

resource "aws_organizations_policy_attachment" "prevent_disable_config" {
  policy_id = aws_organizations_policy.prevent_disable_config.id
  target_id = var.root_id
}

resource "aws_organizations_policy_attachment" "prevent_disable_guardduty" {
  policy_id = aws_organizations_policy.prevent_disable_guardduty.id
  target_id = var.root_id
}

# Variables
variable "organization_id" {
  description = "AWS Organizations ID"
  type        = string
}

variable "root_id" {
  description = "Root organizational unit ID"
  type        = string
}

