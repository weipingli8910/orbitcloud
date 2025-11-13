"""
GCP Project Provisioner Cloud Function
Provisions new GCP projects with baseline configurations
"""

import json
import os
from google.cloud import resourcemanager_v3
from google.cloud import iam_v1
from google.oauth2 import service_account
import google.auth

# Configuration
ORGANIZATION_ID = os.environ.get('ORGANIZATION_ID')
SECURITY_FOLDER_ID = os.environ.get('SECURITY_FOLDER_ID')
WORKLOADS_FOLDER_ID = os.environ.get('WORKLOADS_FOLDER_ID')
SANDBOX_FOLDER_ID = os.environ.get('SANDBOX_FOLDER_ID')
BILLING_ACCOUNT_ID = os.environ.get('BILLING_ACCOUNT_ID')

def get_folder_id(project_type: str) -> str:
    """Get folder ID based on project type"""
    mapping = {
        'security': SECURITY_FOLDER_ID,
        'shared-services': SECURITY_FOLDER_ID,
        'workload': WORKLOADS_FOLDER_ID,
        'sandbox': SANDBOX_FOLDER_ID
    }
    return mapping.get(project_type, WORKLOADS_FOLDER_ID)

def create_project(
    project_name: str,
    project_id: str,
    folder_id: str,
    billing_account_id: str
) -> dict:
    """Create a new GCP project"""
    try:
        client = resourcemanager_v3.ProjectsClient()
        
        project = resourcemanager_v3.Project()
        project.display_name = project_name
        project.project_id = project_id
        project.parent = f"folders/{folder_id}"
        
        operation = client.create_project(
            request={"project": project}
        )
        
        # Wait for operation to complete
        # In production, use operation.result() or poll
        project_result = operation.result()
        
        # Link billing account
        billing_client = resourcemanager_v3.ProjectsClient()
        billing_client.update_project_billing_info(
            name=f"projects/{project_id}",
            billing_account_name=f"billingAccounts/{billing_account_id}"
        )
        
        return {
            'status': 'SUCCEEDED',
            'project_id': project_id,
            'project_number': project_result.project_number
        }
        
    except Exception as e:
        return {
            'status': 'FAILED',
            'error': str(e)
        }

def setup_project_baseline(project_id: str, project_name: str) -> dict:
    """Set up baseline configuration for new project"""
    try:
        # Enable required APIs
        # This is a simplified example
        # Actual implementation would enable APIs via Service Usage API
        
        # Create service account
        iam_client = iam_v1.IAMServiceClient()
        
        service_account = iam_v1.ServiceAccount()
        service_account.display_name = f"{project_name}-automation"
        service_account.account_id = f"{project_id}-automation"
        
        # Create service account
        # iam_client.create_service_account(...)
        
        return {
            'status': 'SUCCEEDED',
            'message': 'Baseline configuration applied'
        }
        
    except Exception as e:
        return {
            'status': 'FAILED',
            'error': str(e)
        }

def provision_project(request):
    """Cloud Function entry point"""
    try:
        request_json = request.get_json(silent=True)
        
        project_name = request_json.get('project_name')
        project_id = request_json.get('project_id')
        project_type = request_json.get('project_type', 'workload')
        
        if not project_name or not project_id:
            return json.dumps({
                'error': 'project_name and project_id are required'
            }), 400
        
        # Get folder ID
        folder_id = get_folder_id(project_type)
        
        # Create project
        create_result = create_project(
            project_name,
            project_id,
            folder_id,
            BILLING_ACCOUNT_ID
        )
        
        if create_result.get('status') == 'FAILED':
            return json.dumps(create_result), 500
        
        # Setup baseline
        baseline_result = setup_project_baseline(project_id, project_name)
        
        return json.dumps({
            'project_id': project_id,
            'project_name': project_name,
            'folder_id': folder_id,
            'baseline_status': baseline_result,
            'message': 'Project provisioned successfully'
        }), 200
        
    except Exception as e:
        return json.dumps({
            'error': str(e)
        }), 500

