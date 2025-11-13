import { Command } from 'commander';
import inquirer from 'inquirer';
import { apiClient } from '../lib/api-client';
import { printTable } from '../lib/utils';
import chalk from 'chalk';

export const accountCommands = new Command('accounts')
  .alias('acc')
  .description('Account management commands');

accountCommands
  .command('list')
  .alias('ls')
  .description('List all accounts')
  .option('-p, --provider <provider>', 'Filter by provider (aws, azure, gcp)')
  .action(async (options) => {
    try {
      const response = await apiClient.getAccounts(options.provider);
      const accounts = response.data;

      if (accounts.length === 0) {
        console.log(chalk.yellow('No accounts found'));
        return;
      }

      const tableData = accounts.map((acc: any) => ({
        ID: acc.id,
        Name: acc.name,
        Provider: acc.cloudProvider.toUpperCase(),
        'Account ID': acc.accountId,
        Type: acc.accountType,
        Status: acc.status,
        Region: acc.region || '-',
      }));

      printTable(tableData);
    } catch (error: any) {
      console.error(chalk.red('❌ Error:'), error.message);
      process.exit(1);
    }
  });

accountCommands
  .command('get <id>')
  .description('Get account details')
  .action(async (id) => {
    try {
      const response = await apiClient.getAccount(id);
      const account = response.data;

      console.log(chalk.blue('\nAccount Details:'));
      console.log(`  ID: ${account.id}`);
      console.log(`  Name: ${account.name}`);
      console.log(`  Provider: ${account.cloudProvider.toUpperCase()}`);
      console.log(`  Account ID: ${account.accountId}`);
      console.log(`  Type: ${account.accountType}`);
      console.log(`  Status: ${account.status}`);
      console.log(`  Region: ${account.region || '-'}`);
      console.log(`  Created: ${new Date(account.createdAt).toLocaleString()}`);
    } catch (error: any) {
      console.error(chalk.red('❌ Error:'), error.message);
      process.exit(1);
    }
  });

accountCommands
  .command('provision')
  .alias('create')
  .description('Provision a new account')
  .action(async () => {
    const answers = await inquirer.prompt([
      {
        type: 'input',
        name: 'accountName',
        message: 'Account name:',
        validate: (input) => input.length >= 3 || 'Name must be at least 3 characters',
      },
      {
        type: 'input',
        name: 'email',
        message: 'Email:',
        validate: (input) => input.includes('@') || 'Please enter a valid email',
      },
      {
        type: 'list',
        name: 'cloudProvider',
        message: 'Cloud provider:',
        choices: ['aws', 'azure', 'gcp'],
      },
      {
        type: 'list',
        name: 'accountType',
        message: 'Account type:',
        choices: ['workload', 'security', 'shared-services', 'sandbox'],
      },
      {
        type: 'input',
        name: 'region',
        message: 'Region (optional):',
      },
    ]);

    try {
      const response = await apiClient.provisionAccount(answers);
      console.log(chalk.green('✅ Provisioning request submitted!'));
      console.log(`  Request ID: ${response.data.requestId}`);
      console.log(`  Status: ${response.data.status}`);
    } catch (error: any) {
      console.error(chalk.red('❌ Error:'), error.message);
      process.exit(1);
    }
  });

accountCommands
  .command('delete <id>')
  .alias('rm')
  .description('Delete an account')
  .action(async (id) => {
    const { confirm } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'confirm',
        message: `Are you sure you want to delete account ${id}?`,
        default: false,
      },
    ]);

    if (!confirm) {
      console.log(chalk.yellow('Cancelled'));
      return;
    }

    try {
      await apiClient.deleteAccount(id);
      console.log(chalk.green('✅ Account deleted successfully'));
    } catch (error: any) {
      console.error(chalk.red('❌ Error:'), error.message);
      process.exit(1);
    }
  });

