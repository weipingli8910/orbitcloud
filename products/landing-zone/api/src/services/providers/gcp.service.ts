import { ProjectsClient } from '@google-cloud/resource-manager';
import { IamClient } from '@google-cloud/iam';
import { logger } from '../../utils/logger';

interface CreateProjectParams {
  projectName: string;
  projectId?: string;
  parent?: string; // Organization ID or Folder ID
  labels?: Record<string, string>;
}

interface ProjectStatus {
  projectId: string;
  status: 'pending' | 'active' | 'failed';
  name: string;
  error?: string;
}

class GCPService {
  private projectsClient: ProjectsClient;
  private iamClient: IamClient;
  private organizationId: string;

  constructor() {
    // Initialize GCP clients
    // Credentials can be provided via:
    // 1. GOOGLE_APPLICATION_CREDENTIALS environment variable (path to service account key)
    // 2. Service account key JSON in GCP_SERVICE_ACCOUNT_KEY env var
    // 3. Default credentials (gcloud auth application-default login)

    const credentials = process.env.GCP_SERVICE_ACCOUNT_KEY
      ? JSON.parse(process.env.GCP_SERVICE_ACCOUNT_KEY)
      : undefined;

    this.projectsClient = new ProjectsClient({
      credentials,
      projectId: process.env.GCP_PROJECT_ID,
    });

    this.iamClient = new IamClient({
      credentials,
    });

    this.organizationId = process.env.GCP_ORGANIZATION_ID || '';
  }

  /**
   * Create a new GCP project
   */
  async createProject(params: CreateProjectParams): Promise<ProjectStatus> {
    try {
      logger.info(`Creating GCP project: ${params.projectName}`);

      // Generate project ID if not provided
      const projectId = params.projectId || this.generateProjectId(params.projectName);

      // Create project request
      const [operation] = await this.projectsClient.createProject({
        project: {
          projectId,
          displayName: params.projectName,
          parent: params.parent || (this.organizationId ? `organizations/${this.organizationId}` : undefined),
          labels: params.labels || {},
        },
      });

      // Wait for operation to complete
      const [project] = await operation.promise();

      if (!project.projectId) {
        throw new Error('Project creation failed: No project ID returned');
      }

      // Enable required APIs
      await this.enableProjectAPIs(project.projectId);

      return {
        projectId: project.projectId,
        status: 'active',
        name: project.displayName || params.projectName,
      };
    } catch (error: any) {
      logger.error('GCP project creation failed:', error);
      return {
        projectId: params.projectId || this.generateProjectId(params.projectName),
        status: 'failed',
        name: params.projectName,
        error: error.message,
      };
    }
  }

  /**
   * Generate a valid GCP project ID from project name
   */
  private generateProjectId(projectName: string): string {
    // GCP project IDs must be:
    // - 6-30 characters
    // - Lowercase letters, numbers, and hyphens
    // - Must start with a letter
    // - Must be globally unique

    let projectId = projectName
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');

    // Ensure it starts with a letter
    if (!/^[a-z]/.test(projectId)) {
      projectId = 'p-' + projectId;
    }

    // Add timestamp for uniqueness
    const timestamp = Date.now().toString().slice(-6);
    projectId = `${projectId}-${timestamp}`;

    // Ensure length is within limits
    if (projectId.length > 30) {
      projectId = projectId.substring(0, 27) + timestamp;
    }

    return projectId;
  }

  /**
   * Enable required APIs for the project
   */
  private async enableProjectAPIs(projectId: string): Promise<void> {
    try {
      // List of commonly required APIs
      const requiredAPIs = [
        'compute.googleapis.com',
        'iam.googleapis.com',
        'cloudresourcemanager.googleapis.com',
        'logging.googleapis.com',
        'monitoring.googleapis.com',
      ];

      // Note: Enabling APIs requires Service Usage API
      // This is a simplified example - actual implementation would use Service Usage API
      logger.info(`Enabling APIs for project ${projectId}`);
      
      // In a real implementation, you would:
      // 1. Use Service Usage API to enable each API
      // 2. Wait for each API to be enabled
      // 3. Handle errors appropriately
    } catch (error: any) {
      logger.error('Failed to enable project APIs:', error);
      // Don't throw - API enabling is optional for project creation
    }
  }

  /**
   * Get project details
   */
  async getProject(projectId: string): Promise<any> {
    try {
      const [project] = await this.projectsClient.getProject({
        name: `projects/${projectId}`,
      });

      return {
        projectId: project.projectId,
        name: project.displayName,
        state: project.state,
        createTime: project.createTime,
        labels: project.labels,
      };
    } catch (error: any) {
      logger.error('Failed to get project:', error);
      throw new Error(`Failed to get project: ${error.message}`);
    }
  }

  /**
   * Delete project
   */
  async deleteProject(projectId: string): Promise<void> {
    try {
      // GCP projects can be deleted, but they go through a deletion lifecycle
      await this.projectsClient.deleteProject({
        name: `projects/${projectId}`,
      });

      logger.info(`Deleted project ${projectId}`);
    } catch (error: any) {
      logger.error('Failed to delete project:', error);
      throw new Error(`Failed to delete project: ${error.message}`);
    }
  }

  /**
   * List projects
   */
  async listProjects(parent?: string): Promise<any[]> {
    try {
      const projects = [];
      const parentResource = parent || (this.organizationId ? `organizations/${this.organizationId}` : undefined);

      const [projectList] = await this.projectsClient.searchProjects({
        query: parentResource ? `parent.id:${parentResource.split('/')[1]}` : undefined,
      });

      for (const project of projectList || []) {
        projects.push({
          projectId: project.projectId,
          name: project.displayName,
          state: project.state,
        });
      }

      return projects;
    } catch (error: any) {
      logger.error('Failed to list projects:', error);
      throw new Error(`Failed to list projects: ${error.message}`);
    }
  }

  /**
   * Set IAM policy for project
   */
  async setIamPolicy(projectId: string, policy: any): Promise<void> {
    try {
      await this.projectsClient.setIamPolicy({
        resource: `projects/${projectId}`,
        policy,
      });

      logger.info(`Set IAM policy for project ${projectId}`);
    } catch (error: any) {
      logger.error('Failed to set IAM policy:', error);
      throw new Error(`Failed to set IAM policy: ${error.message}`);
    }
  }
}

export const gcpService = new GCPService();


