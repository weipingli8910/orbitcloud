import { Command } from 'commander';
import { apiClient } from '../lib/api-client';
import chalk from 'chalk';

export const dashboardCommands = new Command('dashboard')
  .alias('dash')
  .description('Dashboard commands');

dashboardCommands
  .command('summary')
  .description('Get dashboard summary')
  .action(async () => {
    try {
      const response = await apiClient.getDashboardStats();
      const stats = response.data;

      console.log(chalk.blue('\n📊 Dashboard Summary\n'));
      console.log(`Total Accounts: ${chalk.bold(stats.totalAccounts)}`);
      console.log(`  AWS: ${stats.accountsByProvider.aws}`);
      console.log(`  Azure: ${stats.accountsByProvider.azure}`);
      console.log(`  GCP: ${stats.accountsByProvider.gcp}`);
      console.log(`\nTotal Cost: ${chalk.bold('$' + stats.totalCost.toLocaleString())}`);
      console.log(`  AWS: $${stats.costByProvider.aws.toLocaleString()}`);
      console.log(`  Azure: $${stats.costByProvider.azure.toLocaleString()}`);
      console.log(`  GCP: $${stats.costByProvider.gcp.toLocaleString()}`);
      console.log(`\nSecurity Findings:`);
      console.log(`  Critical: ${chalk.red(stats.securityFindings.critical)}`);
      console.log(`  High: ${chalk.yellow(stats.securityFindings.high)}`);
      console.log(`  Medium: ${stats.securityFindings.medium}`);
      console.log(`  Low: ${stats.securityFindings.low}`);
      console.log(`\nCompliance Score: ${chalk.bold(stats.complianceScore + '%')}`);
    } catch (error: any) {
      console.error(chalk.red('❌ Error:'), error.message);
      process.exit(1);
    }
  });

