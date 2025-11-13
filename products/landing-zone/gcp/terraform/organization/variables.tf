variable "organization_id" {
  description = "GCP Organization ID"
  type        = string
}

variable "organization_name" {
  description = "Name of the organization"
  type        = string
  default     = "my-org"
}

variable "region" {
  description = "GCP region"
  type        = string
  default     = "us-central1"
}

variable "log_retention_days" {
  description = "Number of days to retain logs"
  type        = number
  default     = 90
}

variable "project_id" {
  description = "GCP Project ID for management resources"
  type        = string
}

