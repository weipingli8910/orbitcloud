terraform {
  required_version = ">= 1.0"
  
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 5.0"
    }
  }

  backend "gcs" {
    # Configure backend for state management
    # bucket = "terraform-state-bucket"
    # prefix = "landing-zone/organization"
  }
}

provider "google" {
  region = var.region
}

# Folder Hierarchy
resource "google_folder" "security" {
  display_name = "Security"
  parent       = var.organization_id
}

resource "google_folder" "shared_services" {
  display_name = "SharedServices"
  parent       = var.organization_id
}

resource "google_folder" "workloads" {
  display_name = "Workloads"
  parent       = var.organization_id
}

resource "google_folder" "sandbox" {
  display_name = "Sandbox"
  parent       = var.organization_id
}

# Organization Policies
module "organization_policies" {
  source = "../modules/organization-policies"
  
  organization_id = var.organization_id
}

# Logging Sink for Organization
resource "google_logging_organization_sink" "organization_logs" {
  name             = "${var.organization_name}-organization-logs"
  org_id           = var.organization_id
  destination      = "storage.googleapis.com/${google_storage_bucket.logs.name}"
  include_children = true
  
  filter = "resource.type=*"
}

resource "google_storage_bucket" "logs" {
  name          = "${var.organization_name}-organization-logs-${data.google_project.current.number}"
  location      = var.region
  force_destroy = false
  
  uniform_bucket_level_access = true
  
  lifecycle_rule {
    condition {
      age = var.log_retention_days
    }
    action {
      type = "Delete"
    }
  }
  
  labels = {
    environment = "management"
    managed-by  = "terraform"
    project     = "landing-zone"
  }
}

# IAM Custom Roles
resource "google_organization_iam_custom_role" "landing_zone_admin" {
  role_id     = "landingZoneAdmin"
  org_id      = var.organization_id
  title       = "Landing Zone Administrator"
  description = "Custom role for landing zone administration"
  
  permissions = [
    "resourcemanager.folders.create",
    "resourcemanager.folders.get",
    "resourcemanager.folders.list",
    "resourcemanager.folders.update",
    "resourcemanager.projects.create",
    "resourcemanager.projects.get",
    "resourcemanager.projects.list",
    "resourcemanager.projects.update",
    "iam.serviceAccounts.create",
    "iam.serviceAccounts.get",
    "iam.serviceAccounts.list",
    "iam.roles.create",
    "iam.roles.get",
    "iam.roles.list",
  ]
}

# Service Account for Automation
resource "google_service_account" "landing_zone_automation" {
  account_id   = "landing-zone-automation"
  display_name = "Landing Zone Automation"
  project      = data.google_project.current.project_id
}

resource "google_project_iam_member" "automation_admin" {
  project = data.google_project.current.project_id
  role    = google_organization_iam_custom_role.landing_zone_admin.name
  member  = "serviceAccount:${google_service_account.landing_zone_automation.email}"
}

# Variables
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

data "google_project" "current" {
  project_id = var.project_id
}

variable "project_id" {
  description = "GCP Project ID for management resources"
  type        = string
}

# Outputs
output "security_folder_id" {
  description = "Security folder ID"
  value       = google_folder.security.id
}

output "shared_services_folder_id" {
  description = "Shared Services folder ID"
  value       = google_folder.shared_services.id
}

output "workloads_folder_id" {
  description = "Workloads folder ID"
  value       = google_folder.workloads.id
}

output "sandbox_folder_id" {
  description = "Sandbox folder ID"
  value       = google_folder.sandbox.id
}

output "logs_bucket_name" {
  description = "Logs storage bucket name"
  value       = google_storage_bucket.logs.name
}

output "automation_service_account_email" {
  description = "Automation service account email"
  value       = google_service_account.landing_zone_automation.email
}

