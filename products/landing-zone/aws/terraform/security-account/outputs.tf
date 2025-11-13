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

output "kms_key_arn" {
  description = "KMS key ARN for encryption"
  value       = aws_kms_key.security_key.arn
}

output "config_aggregator_arn" {
  description = "AWS Config aggregator ARN"
  value       = aws_config_configuration_aggregator.organization.arn
}

output "guardduty_detector_id" {
  description = "GuardDuty detector ID"
  value       = aws_guardduty_detector.organization.id
}

output "security_hub_arn" {
  description = "Security Hub ARN"
  value       = aws_securityhub_account.security.arn
}

