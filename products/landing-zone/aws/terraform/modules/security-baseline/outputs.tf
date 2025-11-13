output "cloudtrail_arn" {
  description = "CloudTrail ARN"
  value       = aws_cloudtrail.account_trail.arn
}

output "config_recorder_arn" {
  description = "AWS Config recorder ARN"
  value       = aws_config_configuration_recorder.account.arn
}

output "guardduty_detector_id" {
  description = "GuardDuty detector ID"
  value       = aws_guardduty_detector.account.id
}

output "security_hub_arn" {
  description = "Security Hub ARN"
  value       = aws_securityhub_account.account.arn
}

