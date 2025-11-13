import { Command } from 'commander';
import { apiClient } from '../lib/api-client';
import chalk from 'chalk';

export const securityCommands = new Command('security')
  .alias('sec')
  .description('Security commands');

securityCommands
  .command('findings')
  .description('List security findings')
  .action(async () => {
    try {
      const response = await apiClient.getSecurityFindings();
      const findings = response.data;

      if (findings.length === 0) {
        console.log(chalk.green('✅ No security findings'));
        return;
      }

      console.log(chalk.blue('\nSecurity Findings:\n'));
      findings.forEach((finding: any) => {
        const severityColor = {
          critical: chalk.red,
          high: chalk.yellow,
          medium: chalk.blue,
          low: chalk.gray,
        }[finding.severity] || chalk.white;

        console.log(
          `  ${severityColor(finding.severity.toUpperCase())}: ${finding.title}`
        );
      });
    } catch (error: any) {
      console.error(chalk.red('❌ Error:'), error.message);
      process.exit(1);
    }
  });

securityCommands
  .command('compliance')
  .description('Get compliance status')
  .action(async () => {
    try {
      const response = await apiClient.getCompliance();
      const compliance = response.data;

      console.log(chalk.blue('\nCompliance Status:\n'));
      console.log(`  Score: ${chalk.bold(compliance.score + '%')}`);
      console.log(`  Frameworks: ${compliance.frameworks.join(', ')}`);
    } catch (error: any) {
      console.error(chalk.red('❌ Error:'), error.message);
      process.exit(1);
    }
  });

