variable "aws_region" {
  description = "AWS region"
  type        = string
  default     = "us-east-1"
}

variable "organization_id" {
  description = "AWS Organizations ID"
  type        = string
}

variable "security_ou_id" {
  description = "Security OU ID"
  type        = string
}

variable "workloads_ou_id" {
  description = "Workloads OU ID"
  type        = string
}

variable "sandbox_ou_id" {
  description = "Sandbox OU ID"
  type        = string
}

