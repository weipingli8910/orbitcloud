#!/usr/bin/env node

import { Command } from 'commander';
import { authCommands } from './commands/auth';
import { accountCommands } from './commands/accounts';
import { dashboardCommands } from './commands/dashboard';
import { policyCommands } from './commands/policies';
import { securityCommands } from './commands/security';
import { costCommands } from './commands/costs';

const program = new Command();

program
  .name('orbitcloud')
  .description('CLI for OrbitCloud Landing Zone Management')
  .version('1.0.0');

// Add command groups
program.addCommand(authCommands);
program.addCommand(accountCommands);
program.addCommand(dashboardCommands);
program.addCommand(policyCommands);
program.addCommand(securityCommands);
program.addCommand(costCommands);

program.parse();

