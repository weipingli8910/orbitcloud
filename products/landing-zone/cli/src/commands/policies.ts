import { Command } from 'commander';
import { apiClient } from '../lib/api-client';
import chalk from 'chalk';

export const policyCommands = new Command('policies')
  .alias('policy')
  .description('Policy management commands');

policyCommands
  .command('list')
  .alias('ls')
  .description('List all policies')
  .action(async () => {
    try {
      const response = await apiClient.getPolicies();
      const policies = response.data;

      if (policies.length === 0) {
        console.log(chalk.yellow('No policies found'));
        return;
      }

      console.log(chalk.blue('\nPolicies:\n'));
      policies.forEach((policy: any) => {
        console.log(`  ${policy.id}: ${policy.name} (${policy.cloudProvider})`);
      });
    } catch (error: any) {
      console.error(chalk.red('❌ Error:'), error.message);
      process.exit(1);
    }
  });

policyCommands
  .command('get <id>')
  .description('Get policy details')
  .action(async (id) => {
    try {
      const response = await apiClient.getPolicy(id);
      const policy = response.data;

      console.log(chalk.blue('\nPolicy Details:'));
      console.log(`  ID: ${policy.id}`);
      console.log(`  Name: ${policy.name}`);
      console.log(`  Provider: ${policy.cloudProvider}`);
    } catch (error: any) {
      console.error(chalk.red('❌ Error:'), error.message);
      process.exit(1);
    }
  });

