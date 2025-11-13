terraform {
  required_version = ">= 1.0"
  
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      ManagedBy   = "Terraform"
      Project     = "LandingZone"
      Environment = "Security"
    }
  }
}

# Centralized CloudTrail bucket for all accounts
resource "aws_s3_bucket" "centralized_cloudtrail" {
  bucket        = "${var.organization_name}-cloudtrail-centralized-${data.aws_caller_identity.current.account_id}"
  force_destroy = false
}

resource "aws_s3_bucket_versioning" "centralized_cloudtrail" {
  bucket = aws_s3_bucket.centralized_cloudtrail.id
  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "centralized_cloudtrail" {
  bucket = aws_s3_bucket.centralized_cloudtrail.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_public_access_block" "centralized_cloudtrail" {
  bucket = aws_s3_bucket.centralized_cloudtrail.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_lifecycle_configuration" "centralized_cloudtrail" {
  bucket = aws_s3_bucket.centralized_cloudtrail.id

  rule {
    id     = "cloudtrail_logs"
    status = "Enabled"

    expiration {
      days = var.cloudtrail_log_retention_days
    }

    noncurrent_version_expiration {
      noncurrent_days = 30
    }
  }
}

# CloudTrail bucket policy to allow all accounts to write
resource "aws_s3_bucket_policy" "centralized_cloudtrail" {
  bucket = aws_s3_bucket.centralized_cloudtrail.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid    = "AWSCloudTrailAclCheck"
        Effect = "Allow"
        Principal = {
          Service = "cloudtrail.amazonaws.com"
        }
        Action   = "s3:GetBucketAcl"
        Resource = aws_s3_bucket.centralized_cloudtrail.arn
        Condition = {
          StringEquals = {
            "AWS:SourceArn" = "arn:aws:cloudtrail:*:${data.aws_caller_identity.current.account_id}:trail/*"
          }
        }
      },
      {
        Sid    = "AWSCloudTrailWrite"
        Effect = "Allow"
        Principal = {
          Service = "cloudtrail.amazonaws.com"
        }
        Action   = "s3:PutObject"
        Resource = "${aws_s3_bucket.centralized_cloudtrail.arn}/*"
        Condition = {
          StringEquals = {
            "s3:x-amz-acl" = "bucket-owner-full-control"
            "AWS:SourceArn" = "arn:aws:cloudtrail:*:${data.aws_caller_identity.current.account_id}:trail/*"
          }
        }
      }
    ]
  })
}

# AWS Config - Aggregator
resource "aws_config_configuration_aggregator" "organization" {
  name = "organization-config-aggregator"

  organization_aggregation_source {
    all_regions = true
    role_arn    = aws_iam_role.config_aggregator.arn
  }

  depends_on = [aws_iam_role_policy_attachment.config_aggregator]
}

resource "aws_iam_role" "config_aggregator" {
  name = "ConfigAggregatorRole"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = "config.amazonaws.com"
        }
      }
    ]
  })
}

resource "aws_iam_role_policy_attachment" "config_aggregator" {
  role       = aws_iam_role.config_aggregator.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/ConfigAggregatorRolePolicy"
}

# GuardDuty - Organization-wide
resource "aws_guardduty_organization_admin_account" "security" {
  admin_account_id = data.aws_caller_identity.current.account_id
}

resource "aws_guardduty_detector" "organization" {
  enable                       = true
  finding_publishing_frequency = "FIFTEEN_MINUTES"
}

# Security Hub - Organization-wide
resource "aws_securityhub_account" "security" {
  enable_default_standards = true
}

resource "aws_securityhub_organization_admin_account" "security" {
  admin_account_id = data.aws_caller_identity.current.account_id
}

# IAM Access Analyzer
resource "aws_accessanalyzer_analyzer" "organization" {
  analyzer_name = "organization-analyzer"
  type          = "ORGANIZATION"
}

# CloudWatch Logs for centralized logging
resource "aws_cloudwatch_log_group" "centralized_logs" {
  name              = "/aws/landing-zone/centralized-logs"
  retention_in_days = var.log_retention_days
}

# KMS Key for encryption
resource "aws_kms_key" "security_key" {
  description             = "KMS key for security account resources"
  deletion_window_in_days = 30
  enable_key_rotation     = true

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid    = "Enable IAM User Permissions"
        Effect = "Allow"
        Principal = {
          AWS = "arn:aws:iam::${data.aws_caller_identity.current.account_id}:root"
        }
        Action   = "kms:*"
        Resource = "*"
      },
      {
        Sid    = "Allow CloudTrail"
        Effect = "Allow"
        Principal = {
          Service = "cloudtrail.amazonaws.com"
        }
        Action = [
          "kms:Decrypt",
          "kms:GenerateDataKey"
        ]
        Resource = "*"
        Condition = {
          StringEquals = {
            "kms:ViaService" = "s3.${var.aws_region}.amazonaws.com"
          }
        }
      }
    ]
  })
}

resource "aws_kms_alias" "security_key" {
  name          = "alias/landing-zone-security"
  target_key_id   = aws_kms_key.security_key.key_id
}

data "aws_caller_identity" "current" {}

# Variables
variable "aws_region" {
  description = "AWS region"
  type        = string
  default     = "us-east-1"
}

variable "organization_name" {
  description = "Name of the organization"
  type        = string
  default     = "my-org"
}

variable "cloudtrail_log_retention_days" {
  description = "Number of days to retain CloudTrail logs"
  type        = number
  default     = 90
}

variable "log_retention_days" {
  description = "Number of days to retain CloudWatch logs"
  type        = number
  default     = 30
}

# Outputs
output "cloudtrail_bucket_arn" {
  description = "ARN of centralized CloudTrail bucket"
  value       = aws_s3_bucket.centralized_cloudtrail.arn
}

output "cloudtrail_bucket_name" {
  description = "Name of centralized CloudTrail bucket"
  value       = aws_s3_bucket.centralized_cloudtrail.id
}

output "kms_key_id" {
  description = "KMS key ID for encryption"
  value       = aws_kms_key.security_key.key_id
}

