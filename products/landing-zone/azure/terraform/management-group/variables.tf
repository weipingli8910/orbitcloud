variable "organization_name" {
  description = "Name of the organization"
  type        = string
  default     = "my-org"
}

variable "location" {
  description = "Azure region"
  type        = string
  default     = "eastus"
}

variable "log_retention_days" {
  description = "Number of days to retain logs"
  type        = number
  default     = 90
}

