terraform {
  required_version = ">= 1.0"
  
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 5.0"
    }
  }
}

provider "google" {
  region = var.region
}

# Security Project
resource "google_project" "security" {
  name            = "${var.organization_name}-security"
  project_id      = "${var.organization_name}-security-${random_id.project_suffix.hex}"
  folder_id       = var.security_folder_id
  billing_account = var.billing_account_id
  
  labels = {
    environment = "security"
    managed-by  = "terraform"
    project     = "landing-zone"
  }
}

resource "random_id" "project_suffix" {
  byte_length = 4
}

# Enable Required APIs
resource "google_project_service" "security_apis" {
  for_each = toset([
    "logging.googleapis.com",
    "monitoring.googleapis.com",
    "securitycenter.googleapis.com",
    "cloudasset.googleapis.com",
    "cloudkms.googleapis.com",
    "secretmanager.googleapis.com",
  ])

  project = google_project.security.project_id
  service = each.value

  disable_dependent_services = false
}

# Security Command Center
resource "google_security_scanner_scan_config" "security_scan" {
  display_name = "organization-security-scan"
  starting_urls = ["https://example.com"]
  project      = google_project.security.project_id
}

# Cloud Asset Inventory
resource "google_cloudasset_folder_feed" "asset_feed" {
  folder      = var.security_folder_id
  feed_id     = "asset-feed"
  content_type = "RESOURCE"
  
  asset_names = ["//cloudresourcemanager.googleapis.com/projects/*"]
  
  feed_output_config {
    pubsub_destination {
      topic = google_pubsub_topic.asset_feed.id
    }
  }
}

resource "google_pubsub_topic" "asset_feed" {
  name    = "asset-feed-topic"
  project = google_project.security.project_id
}

# Logging Sink for Security Logs
resource "google_logging_folder_sink" "security_logs" {
  name        = "${var.organization_name}-security-logs"
  folder      = var.security_folder_id
  destination = "storage.googleapis.com/${google_storage_bucket.security_logs.name}"
  
  filter = "resource.type=* AND severity>=WARNING"
  
  include_children = true
}

resource "google_storage_bucket" "security_logs" {
  name          = "${var.organization_name}-security-logs-${random_id.bucket_suffix.hex}"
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
    environment = "security"
    managed-by  = "terraform"
  }
}

resource "random_id" "bucket_suffix" {
  byte_length = 4
}

# Cloud KMS Key Ring
resource "google_kms_key_ring" "security" {
  name     = "${var.organization_name}-security-keyring"
  location = var.region
  project  = google_project.security.project_id
}

resource "google_kms_crypto_key" "security" {
  name            = "security-key"
  key_ring        = google_kms_key_ring.security.id
  rotation_period = "7776000s"  # 90 days
  
  purpose = "ENCRYPT_DECRYPT"
  
  labels = {
    environment = "security"
    managed-by  = "terraform"
  }
}

# Variables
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

variable "billing_account_id" {
  description = "GCP billing account ID"
  type        = string
}

variable "security_folder_id" {
  description = "Security folder ID"
  type        = string
}

variable "log_retention_days" {
  description = "Number of days to retain logs"
  type        = number
  default     = 90
}

# Outputs
output "security_project_id" {
  description = "Security project ID"
  value       = google_project.security.project_id
}

output "security_project_number" {
  description = "Security project number"
  value       = google_project.security.number
}

output "kms_key_ring_id" {
  description = "KMS key ring ID"
  value       = google_kms_key_ring.security.id
}

output "kms_crypto_key_id" {
  description = "KMS crypto key ID"
  value       = google_kms_crypto_key.security.id
}

output "security_logs_bucket_name" {
  description = "Security logs bucket name"
  value       = google_storage_bucket.security_logs.name
}

