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
      Environment = var.environment
      AccountName = var.account_name
    }
  }
}

# Security Baseline
module "security_baseline" {
  source = "../modules/security-baseline"

  account_name                    = var.account_name
  centralized_cloudtrail_bucket  = var.centralized_cloudtrail_bucket
  cloudtrail_kms_key_id          = var.cloudtrail_kms_key_id
  config_bucket_name             = var.config_bucket_name
  vpc_id                         = module.network.vpc_id
  flow_logs_destination          = var.flow_logs_destination
}

# Network
module "network" {
  source = "../modules/network"

  account_name         = var.account_name
  vpc_cidr            = var.vpc_cidr
  public_subnet_cidrs = var.public_subnet_cidrs
  private_subnet_cidrs = var.private_subnet_cidrs
  availability_zones  = var.availability_zones
  enable_flow_logs    = true
  flow_logs_destination = var.flow_logs_destination

  tags = {
    Environment = var.environment
    Project     = var.project_name
  }
}

# Variables
variable "aws_region" {
  description = "AWS region"
  type        = string
  default     = "us-east-1"
}

variable "account_name" {
  description = "Name of the account"
  type        = string
}

variable "environment" {
  description = "Environment (dev, staging, prod)"
  type        = string
}

variable "project_name" {
  description = "Project name"
  type        = string
  default     = ""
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

variable "flow_logs_destination" {
  description = "S3 bucket ARN for VPC Flow Logs"
  type        = string
  default     = ""
}

variable "vpc_cidr" {
  description = "CIDR block for VPC"
  type        = string
  default     = "10.0.0.0/16"
}

variable "public_subnet_cidrs" {
  description = "CIDR blocks for public subnets"
  type        = list(string)
  default     = ["10.0.1.0/24", "10.0.2.0/24"]
}

variable "private_subnet_cidrs" {
  description = "CIDR blocks for private subnets"
  type        = list(string)
  default     = ["10.0.11.0/24", "10.0.12.0/24"]
}

variable "availability_zones" {
  description = "Availability zones"
  type        = list(string)
  default     = ["us-east-1a", "us-east-1b"]
}

# Outputs
output "vpc_id" {
  description = "VPC ID"
  value       = module.network.vpc_id
}

output "public_subnet_ids" {
  description = "Public subnet IDs"
  value       = module.network.public_subnet_ids
}

output "private_subnet_ids" {
  description = "Private subnet IDs"
  value       = module.network.private_subnet_ids
}

