output "scp_ids" {
  description = "Map of SCP names to their IDs"
  value = {
    prevent_leave_org        = aws_organizations_policy.prevent_leave_org.id
    prevent_disable_cloudtrail = aws_organizations_policy.prevent_disable_cloudtrail.id
    prevent_disable_config    = aws_organizations_policy.prevent_disable_config.id
    prevent_disable_guardduty = aws_organizations_policy.prevent_disable_guardduty.id
    require_mfa              = aws_organizations_policy.require_mfa.id
    prevent_root_usage       = aws_organizations_policy.prevent_root_usage.id
    restrict_regions         = aws_organizations_policy.restrict_regions.id
  }
}

