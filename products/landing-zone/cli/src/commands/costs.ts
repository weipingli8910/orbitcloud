import { Command } from 'commander';
import { apiClient } from '../lib/api-client';
import chalk from 'chalk';

export const costCommands = new Command('costs')
  .alias('cost')
  .description('Cost management commands');

costCommands
  .command('summary')
  .description('Get cost summary')
  .action(async () => {
    try {
      const response = await apiClient.getCostSummary();
      const summary = response.data;

      console.log(chalk.blue('\n💰 Cost Summary\n'));
      console.log(`Total: ${chalk.bold('$' + summary.total.toLocaleString())}`);
      console.log(`  AWS: $${summary.byProvider.aws.toLocaleString()}`);
      console.log(`  Azure: $${summary.byProvider.azure.toLocaleString()}`);
      console.log(`  GCP: $${summary.byProvider.gcp.toLocaleString()}`);
    } catch (error: any) {
      console.error(chalk.red('❌ Error:'), error.message);
      process.exit(1);
    }
  });

