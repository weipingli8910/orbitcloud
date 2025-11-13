terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

# CloudTrail for the account
resource "aws_cloudtrail" "account_trail" {
  name                          = "${var.account_name}-trail"
  s3_bucket_name                = var.centralized_cloudtrail_bucket
  include_global_service_events = true
  is_multi_region_trail         = true
  enable_logging                = true
  enable_log_file_validation    = true
  kms_key_id                    = var.cloudtrail_kms_key_id

  event_selector {
    read_write_type                 = "All"
    include_management_events       = true
    exclude_management_event_sources = []

    data_resource {
      type   = "AWS::S3::Object"
      values = ["arn:aws:s3:::*/*"]
    }
  }

  tags = {
    Name        = "${var.account_name}-trail"
    ManagedBy   = "Terraform"
    AccountName = var.account_name
  }
}

# AWS Config
resource "aws_config_configuration_recorder" "account" {
  name     = "${var.account_name}-config-recorder"
  role_arn = aws_iam_role.config.arn

  recording_group {
    all_supported                 = true
    include_global_resource_types = true
  }

  depends_on = [aws_config_delivery_channel.account]
}

resource "aws_config_delivery_channel" "account" {
  name           = "${var.account_name}-config-delivery"
  s3_bucket_name = var.config_bucket_name
  s3_key_prefix  = var.account_name

  snapshot_delivery_properties {
    delivery_frequency = "TwentyFour_Hours"
  }
}

resource "aws_config_configuration_recorder_status" "account" {
  name       = aws_config_configuration_recorder.account.name
  is_enabled = true
  depends_on = [aws_config_delivery_channel.account]
}

resource "aws_iam_role" "config" {
  name = "${var.account_name}-ConfigRole"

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

resource "aws_iam_role_policy_attachment" "config" {
  role       = aws_iam_role.config.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/ConfigRole"
}

# GuardDuty
resource "aws_guardduty_detector" "account" {
  enable                       = true
  finding_publishing_frequency = "FIFTEEN_MINUTES"
}

# Security Hub
resource "aws_securityhub_account" "account" {
  enable_default_standards = true
}

# VPC Flow Logs (if VPC ID provided)
resource "aws_flow_log" "vpc" {
  count                = var.vpc_id != "" ? 1 : 0
  iam_role_arn         = aws_iam_role.vpc_flow_logs[0].arn
  log_destination      = var.flow_logs_destination
  log_destination_type = "s3"
  traffic_type         = "ALL"
  vpc_id               = var.vpc_id
}

resource "aws_iam_role" "vpc_flow_logs" {
  count = var.vpc_id != "" ? 1 : 0
  name  = "${var.account_name}-VPCFlowLogsRole"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = "vpc-flow-logs.amazonaws.com"
        }
      }
    ]
  })
}

resource "aws_iam_role_policy" "vpc_flow_logs" {
  count = var.vpc_id != "" ? 1 : 0
  name  = "${var.account_name}-VPCFlowLogsPolicy"
  role  = aws_iam_role.vpc_flow_logs[0].id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "logs:CreateLogGroup",
          "logs:CreateLogStream",
          "logs:PutLogEvents",
          "logs:DescribeLogGroups",
          "logs:DescribeLogStreams"
        ]
        Resource = "*"
      }
    ]
  })
}

# Variables
variable "account_name" {
  description = "Name of the account"
  type        = string
}

variable "centralized_cloudtrail_bucket" {
  description = "S3 bucket for centralized CloudTrail logs"
  type        = string
}

variable "cloudtrail_kms_key_id" {
  description = "KMS key ID for CloudTrail encryption"
  type        = string
  default     = ""
}

variable "config_bucket_name" {
  description = "S3 bucket for AWS Config"
  type        = string
}

variable "vpc_id" {
  description = "VPC ID for Flow Logs (optional)"
  type        = string
  default     = ""
}

variable "flow_logs_destination" {
  description = "Destination for VPC Flow Logs"
  type        = string
  default     = ""
}

