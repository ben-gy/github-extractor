#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import { authenticate, clearAuth, getAuthStatus } from './auth';
import { listOrgRepositories, verifyOrgAccess, SAMLAuthorizationError } from './github';
import { selectRepositories, confirmDownloadAll, getDownloadOptions } from './interactive';
import { downloadRepositories } from './download';

const program = new Command();

program
  .name('gh-extract')
  .description('CLI tool to extract repositories from GitHub Enterprise organizations with SAML')
  .version('1.0.0');

// Login command
program
  .command('login')
  .description('Authenticate with GitHub (supports SAML)')
  .option('-u, --url <url>', 'GitHub Enterprise base URL (e.g., https://github.company.com/api/v3)')
  .action(async (options) => {
    try {
      await authenticate(options.url);
    } catch (error: any) {
      console.error(chalk.red(`\n✗ Authentication failed: ${error.message}`));
      process.exit(1);
    }
  });

// Logout command
program
  .command('logout')
  .description('Clear saved authentication')
  .action(() => {
    clearAuth();
  });

// Status command
program
  .command('status')
  .description('Show authentication status')
  .action(() => {
    getAuthStatus();
  });

// Extract command
program
  .command('extract')
  .description('Extract repositories from an organization')
  .argument('<organization>', 'GitHub organization name')
  .option('-a, --all', 'Download all repositories without prompting')
  .option('-o, --output <dir>', 'Output directory', './repositories')
  .option('--ssh', 'Use SSH for cloning instead of HTTPS')
  .option('--shallow', 'Perform shallow clone (depth=1)')
  .option('--base-url <url>', 'GitHub Enterprise base URL')
  .action(async (organization: string, options) => {
    try {
      // Authenticate
      const octokit = await authenticate(options.baseUrl);

      // Verify org access
      console.log(chalk.blue(`\nVerifying access to organization: ${organization}...`));
      const hasAccess = await verifyOrgAccess(octokit, organization);

      if (!hasAccess) {
        console.error(
          chalk.red(`\n✗ Organization '${organization}' not found or you don't have access`)
        );
        process.exit(1);
      }

      // List repositories
      const repositories = await listOrgRepositories(octokit, organization);

      if (repositories.length === 0) {
        console.log(chalk.yellow('\nNo repositories found'));
        return;
      }

      // Select repositories or download all
      let selectedRepos = repositories;

      if (!options.all) {
        const confirmed = await confirmDownloadAll(repositories.length);

        if (!confirmed) {
          selectedRepos = await selectRepositories(repositories);
        }
      }

      if (selectedRepos.length === 0) {
        console.log(chalk.yellow('\nNo repositories selected'));
        return;
      }

      // Get download options if not provided
      let downloadOptions;
      if (options.all || options.output) {
        downloadOptions = {
          outputDir: options.output || './repositories',
          useSSH: options.ssh || false,
          depth: options.shallow ? 1 : undefined,
        };
      } else {
        downloadOptions = await getDownloadOptions();
      }

      // Download repositories
      await downloadRepositories(selectedRepos, downloadOptions);

      console.log(chalk.green('\n✓ Extraction complete!'));
    } catch (error: any) {
      if (error instanceof SAMLAuthorizationError) {
        console.error(chalk.red(`\n✗ SAML SSO Authorization Required\n`));
        console.log(
          chalk.yellow('Your Personal Access Token needs to be authorized for this organization.\n')
        );
        console.log(chalk.bold('Fix this in 3 steps:\n'));
        console.log(chalk.cyan('1. Visit: https://github.com/settings/tokens'));
        console.log(chalk.cyan(`2. Find your token and click ${chalk.bold('"Configure SSO"')}`));
        console.log(chalk.cyan(`3. Click ${chalk.bold('"Authorize"')} next to "${error.org}"\n`));
        console.log(chalk.yellow('After authorizing, you need to create a NEW token:'));
        console.log(chalk.cyan('   Run: gh-extract logout'));
        console.log(chalk.cyan('   Run: gh-extract login'));
        console.log(chalk.cyan('   Use the newly authorized token\n'));
        console.log(chalk.gray('Note: You must re-create the token AFTER authorizing SSO'));
        process.exit(1);
      }
      console.error(chalk.red(`\n✗ Error: ${error.message}`));
      process.exit(1);
    }
  });

// List command
program
  .command('list')
  .description('List repositories from an organization')
  .argument('<organization>', 'GitHub organization name')
  .option('--base-url <url>', 'GitHub Enterprise base URL')
  .option('--json', 'Output as JSON')
  .action(async (organization: string, options) => {
    try {
      const octokit = await authenticate(options.baseUrl);
      const repositories = await listOrgRepositories(octokit, organization);

      if (options.json) {
        console.log(JSON.stringify(repositories, null, 2));
      } else {
        console.log(chalk.bold(`\nRepositories in ${organization}:\n`));
        repositories.forEach((repo, index) => {
          const privacy = repo.private ? chalk.red('🔒 Private') : chalk.green('🔓 Public');
          console.log(`${index + 1}. ${chalk.bold(repo.name)} ${privacy}`);
          if (repo.description) {
            console.log(`   ${chalk.gray(repo.description)}`);
          }
          console.log(chalk.gray(`   Updated: ${new Date(repo.updated_at).toLocaleDateString()}`));
          console.log();
        });
      }
    } catch (error: any) {
      if (error instanceof SAMLAuthorizationError) {
        console.error(chalk.red(`\n✗ SAML SSO Authorization Required\n`));
        console.log(
          chalk.yellow('Your Personal Access Token needs to be authorized for this organization.\n')
        );
        console.log(chalk.bold('Fix this in 3 steps:\n'));
        console.log(chalk.cyan('1. Visit: https://github.com/settings/tokens'));
        console.log(chalk.cyan(`2. Find your token and click ${chalk.bold('"Configure SSO"')}`));
        console.log(chalk.cyan(`3. Click ${chalk.bold('"Authorize"')} next to "${error.org}"\n`));
        console.log(chalk.yellow('After authorizing, you need to create a NEW token:'));
        console.log(chalk.cyan('   Run: gh-extract logout'));
        console.log(chalk.cyan('   Run: gh-extract login'));
        console.log(chalk.cyan('   Use the newly authorized token\n'));
        console.log(chalk.gray('Note: You must re-create the token AFTER authorizing SSO'));
        process.exit(1);
      }
      console.error(chalk.red(`\n✗ Error: ${error.message}`));
      process.exit(1);
    }
  });

// Error handling
program.exitOverride();

try {
  program.parse();
} catch (error: any) {
  if (error.code !== 'commander.help' && error.code !== 'commander.version') {
    console.error(chalk.red(`\n✗ Error: ${error.message}`));
    process.exit(1);
  }
}
