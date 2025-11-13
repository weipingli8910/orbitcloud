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

