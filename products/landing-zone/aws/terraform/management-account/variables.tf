variable "aws_region" {
  description = "AWS region for resources"
  type        = string
  default     = "us-east-1"
}

variable "organization_name" {
  description = "Name of the organization"
  type        = string
  default     = "my-org"
}

variable "enable_cloudtrail" {
  description = "Enable CloudTrail for management account"
  type        = bool
  default     = true
}

variable "cloudtrail_log_retention_days" {
  description = "Number of days to retain CloudTrail logs"
  type        = number
  default     = 90
}

