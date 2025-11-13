import { Command } from 'commander';
import inquirer from 'inquirer';
import { apiClient } from '../lib/api-client';
import { configStore } from '../lib/config';
import chalk from 'chalk';

export const authCommands = new Command('auth')
  .alias('login')
  .description('Authentication commands');

authCommands
  .command('login')
  .description('Login to OrbitCloud API')
  .action(async () => {
    const answers = await inquirer.prompt([
      {
        type: 'input',
        name: 'email',
        message: 'Email:',
        validate: (input) => input.includes('@') || 'Please enter a valid email',
      },
      {
        type: 'password',
        name: 'password',
        message: 'Password:',
        mask: '*',
      },
    ]);

    try {
      const response = await apiClient.login(answers.email, answers.password);
      configStore.set('token', response.data.token);
      configStore.set('user', response.data.user);
      console.log(chalk.green('✅ Login successful!'));
      console.log(chalk.gray(`Logged in as: ${response.data.user.email}`));
    } catch (error: any) {
      console.error(chalk.red('❌ Login failed:'), error.message);
      process.exit(1);
    }
  });

authCommands
  .command('logout')
  .description('Logout from OrbitCloud API')
  .action(() => {
    configStore.delete('token');
    configStore.delete('user');
    console.log(chalk.green('✅ Logged out successfully'));
  });

authCommands
  .command('whoami')
  .description('Show current user')
  .action(async () => {
    const user = configStore.get('user');
    if (!user) {
      console.log(chalk.yellow('⚠️  Not logged in'));
      return;
    }

    console.log(chalk.blue('Current user:'));
    console.log(`  Email: ${user.email}`);
    console.log(`  Name: ${user.name}`);
    console.log(`  Role: ${user.role}`);
  });

