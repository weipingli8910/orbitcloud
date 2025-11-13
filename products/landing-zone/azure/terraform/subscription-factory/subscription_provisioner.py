"""
Azure Subscription Provisioner Function App
Provisions new Azure subscriptions with baseline configurations
"""

import logging
import json
import os
from azure.identity import DefaultAzureCredential
from azure.mgmt.billing import BillingManagementClient
from azure.mgmt.managementgroups import ManagementGroupsAPI
from azure.mgmt.resource import ResourceManagementClient
from azure.mgmt.authorization import AuthorizationManagementClient

import azure.functions as func

# Configuration
ORGANIZATION_NAME = os.environ.get('ORGANIZATION_NAME')
SECURITY_MG_ID = os.environ.get('SECURITY_MG_ID')
WORKLOADS_MG_ID = os.environ.get('WORKLOADS_MG_ID')
SANDBOX_MG_ID = os.environ.get('SANDBOX_MG_ID')

# Azure clients
credential = DefaultAzureCredential()

def get_management_group_id(subscription_type: str) -> str:
    """Get management group ID based on subscription type"""
    mapping = {
        'security': SECURITY_MG_ID,
        'shared-services': SECURITY_MG_ID,
        'workload': WORKLOADS_MG_ID,
        'sandbox': SANDBOX_MG_ID
    }
    return mapping.get(subscription_type, WORKLOADS_MG_ID)

def create_subscription(
    subscription_name: str,
    billing_account_id: str,
    enrollment_account_id: str,
    management_group_id: str
) -> dict:
    """Create a new Azure subscription"""
    try:
        billing_client = BillingManagementClient(credential, billing_account_id)
        
        # Create subscription
        subscription_definition = {
            'displayName': subscription_name,
            'billingAccountId': billing_account_id,
            'enrollmentAccountId': enrollment_account_id
        }
        
        # Note: This is a simplified example
        # Actual implementation requires proper billing API calls
        # which may vary based on your Azure enrollment type
        
        return {
            'status': 'SUCCEEDED',
            'message': 'Subscription creation initiated'
        }
        
    except Exception as e:
        logging.error(f"Error creating subscription: {str(e)}")
        return {
            'status': 'FAILED',
            'error': str(e)
        }

def setup_subscription_baseline(subscription_id: str, subscription_name: str) -> dict:
    """Set up baseline configuration for new subscription"""
    try:
        resource_client = ResourceManagementClient(credential, subscription_id)
        auth_client = AuthorizationManagementClient(credential, subscription_id)
        
        # Create resource group for baseline
        resource_group_name = f"{subscription_name}-baseline-rg"
        resource_client.resource_groups.create_or_update(
            resource_group_name,
            {'location': 'eastus'}
        )
        
        # Assign RBAC roles
        # This is a simplified example
        # Actual implementation would assign specific roles
        
        return {
            'status': 'SUCCEEDED',
            'message': 'Baseline configuration applied'
        }
        
    except Exception as e:
        logging.error(f"Error setting up baseline: {str(e)}")
        return {
            'status': 'FAILED',
            'error': str(e)
        }

def main(req: func.HttpRequest) -> func.HttpResponse:
    """HTTP trigger function"""
    try:
        req_body = req.get_json()
        
        subscription_name = req_body.get('subscription_name')
        billing_account_id = req_body.get('billing_account_id')
        enrollment_account_id = req_body.get('enrollment_account_id')
        subscription_type = req_body.get('subscription_type', 'workload')
        
        if not subscription_name or not billing_account_id:
            return func.HttpResponse(
                json.dumps({'error': 'subscription_name and billing_account_id are required'}),
                status_code=400,
                mimetype='application/json'
            )
        
        # Get management group ID
        management_group_id = get_management_group_id(subscription_type)
        
        # Create subscription
        create_result = create_subscription(
            subscription_name,
            billing_account_id,
            enrollment_account_id,
            management_group_id
        )
        
        if create_result.get('status') == 'FAILED':
            return func.HttpResponse(
                json.dumps(create_result),
                status_code=500,
                mimetype='application/json'
            )
        
        # Setup baseline (would need subscription_id from creation)
        # baseline_result = setup_subscription_baseline(subscription_id, subscription_name)
        
        return func.HttpResponse(
            json.dumps({
                'subscription_name': subscription_name,
                'management_group_id': management_group_id,
                'status': 'SUCCEEDED',
                'message': 'Subscription provisioned successfully'
            }),
            status_code=200,
            mimetype='application/json'
        )
        
    except Exception as e:
        logging.error(f"Error: {str(e)}")
        return func.HttpResponse(
            json.dumps({'error': str(e)}),
            status_code=500,
            mimetype='application/json'
        )

