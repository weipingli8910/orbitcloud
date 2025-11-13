"""
AWS Account Provisioner Lambda Function
Provisions new AWS accounts with baseline configurations
"""

import json
import boto3
import time
import os
from typing import Dict, Any

organizations = boto3.client('organizations')
iam = boto3.client('iam')
sts = boto3.client('sts')
cloudformation = boto3.client('cloudformation')

ORGANIZATION_ID = os.environ.get('ORGANIZATION_ID')
SECURITY_OU_ID = os.environ.get('SECURITY_OU_ID')
WORKLOADS_OU_ID = os.environ.get('WORKLOADS_OU_ID')
SANDBOX_OU_ID = os.environ.get('SANDBOX_OU_ID')

# Standard IAM roles to create in new accounts
STANDARD_ROLES = [
    {
        'RoleName': 'OrganizationAccountAccessRole',
        'AssumeRolePolicyDocument': {
            'Version': '2012-10-17',
            'Statement': [{
                'Effect': 'Allow',
                'Principal': {
                    'AWS': f'arn:aws:iam::{sts.get_caller_identity()["Account"]}:root'
                },
                'Action': 'sts:AssumeRole'
            }]
        },
        'ManagedPolicyArns': [
            'arn:aws:iam::aws:policy/AdministratorAccess'
        ]
    },
    {
        'RoleName': 'SecurityAuditRole',
        'AssumeRolePolicyDocument': {
            'Version': '2012-10-17',
            'Statement': [{
                'Effect': 'Allow',
                'Principal': {
                    'AWS': f'arn:aws:iam::{sts.get_caller_identity()["Account"]}:root'
                },
                'Action': 'sts:AssumeRole'
            }]
        },
        'ManagedPolicyArns': [
            'arn:aws:iam::aws:policy/SecurityAudit'
        ]
    }
]


def create_account(account_name: str, email: str, ou_id: str) -> Dict[str, Any]:
    """Create a new AWS account"""
    try:
        response = organizations.create_account(
            Email=email,
            AccountName=account_name,
            RoleName='OrganizationAccountAccessRole',
            IamUserAccessToBilling='ALLOW'
        )
        
        create_account_status_id = response['CreateAccountStatus']['Id']
        
        # Wait for account creation
        while True:
            status_response = organizations.describe_create_account_status(
                CreateAccountRequestId=create_account_status_id
            )
            
            status = status_response['CreateAccountStatus']['State']
            
            if status == 'SUCCEEDED':
                account_id = status_response['CreateAccountStatus']['AccountId']
                break
            elif status == 'FAILED':
                failure_reason = status_response['CreateAccountStatus']['FailureReason']
                raise Exception(f"Account creation failed: {failure_reason}")
            
            time.sleep(5)
        
        # Move account to specified OU
        organizations.move_account(
            AccountId=account_id,
            SourceParentId=ORGANIZATION_ID,
            DestinationParentId=ou_id
        )
        
        return {
            'account_id': account_id,
            'account_name': account_name,
            'status': 'SUCCEEDED'
        }
        
    except Exception as e:
        return {
            'error': str(e),
            'status': 'FAILED'
        }


def setup_account_baseline(account_id: str, account_name: str) -> Dict[str, Any]:
    """Set up baseline configuration for new account"""
    try:
        # Assume role in the new account
        role_arn = f'arn:aws:iam::{account_id}:role/OrganizationAccountAccessRole'
        assumed_role = sts.assume_role(
            RoleArn=role_arn,
            RoleSessionName='AccountProvisioner'
        )
        
        credentials = assumed_role['Credentials']
        session = boto3.Session(
            aws_access_key_id=credentials['AccessKeyId'],
            aws_secret_access_key=credentials['SecretAccessKey'],
            aws_session_token=credentials['SessionToken']
        )
        
        account_iam = session.client('iam')
        
        # Create standard IAM roles
        for role_config in STANDARD_ROLES:
            try:
                account_iam.create_role(
                    RoleName=role_config['RoleName'],
                    AssumeRolePolicyDocument=json.dumps(role_config['AssumeRolePolicyDocument']),
                    Tags=[
                        {'Key': 'ManagedBy', 'Value': 'LandingZone'},
                        {'Key': 'AccountName', 'Value': account_name}
                    ]
                )
                
                for policy_arn in role_config.get('ManagedPolicyArns', []):
                    account_iam.attach_role_policy(
                        RoleName=role_config['RoleName'],
                        PolicyArn=policy_arn
                    )
            except account_iam.exceptions.EntityAlreadyExistsException:
                # Role already exists, continue
                pass
        
        return {
            'status': 'SUCCEEDED',
            'message': 'Baseline configuration applied'
        }
        
    except Exception as e:
        return {
            'status': 'FAILED',
            'error': str(e)
        }


def handler(event: Dict[str, Any], context: Any) -> Dict[str, Any]:
    """Lambda handler function"""
    try:
        body = json.loads(event.get('body', '{}'))
        
        account_name = body.get('account_name')
        email = body.get('email')
        account_type = body.get('account_type', 'workload')  # security, shared-services, workload, sandbox
        
        if not account_name or not email:
            return {
                'statusCode': 400,
                'body': json.dumps({
                    'error': 'account_name and email are required'
                })
            }
        
        # Map account type to OU
        ou_mapping = {
            'security': SECURITY_OU_ID,
            'shared-services': SECURITY_OU_ID,  # Adjust as needed
            'workload': WORKLOADS_OU_ID,
            'sandbox': SANDBOX_OU_ID
        }
        
        ou_id = ou_mapping.get(account_type, WORKLOADS_OU_ID)
        
        # Create account
        create_result = create_account(account_name, email, ou_id)
        
        if create_result.get('status') == 'FAILED':
            return {
                'statusCode': 500,
                'body': json.dumps(create_result)
            }
        
        account_id = create_result['account_id']
        
        # Wait a bit for account to be fully ready
        time.sleep(10)
        
        # Set up baseline
        baseline_result = setup_account_baseline(account_id, account_name)
        
        return {
            'statusCode': 200,
            'body': json.dumps({
                'account_id': account_id,
                'account_name': account_name,
                'baseline_status': baseline_result,
                'message': 'Account provisioned successfully'
            })
        }
        
    except Exception as e:
        return {
            'statusCode': 500,
            'body': json.dumps({
                'error': str(e)
            })
        }

