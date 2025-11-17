import { Octokit } from '@octokit/rest';
import Conf from 'conf';
import chalk from 'chalk';
import inquirer from 'inquirer';

interface Config {
  token?: string;
  baseUrl?: string;
}

const config = new Conf<Config>({ projectName: 'github-extractor' });

export async function authenticate(baseUrl?: string): Promise<Octokit> {
  const savedToken = config.get('token');
  const savedBaseUrl = config.get('baseUrl');

  if (savedToken && (!baseUrl || baseUrl === savedBaseUrl)) {
    console.log(chalk.green('✓ Using saved authentication'));
    return createOctokit(savedToken, savedBaseUrl);
  }

  console.log(chalk.blue('\n🔐 GitHub Authentication'));
  console.log(chalk.yellow('Works with SAML-enabled organizations!\n'));

  const effectiveBaseUrl = baseUrl || 'https://api.github.com';
  const isEnterprise = effectiveBaseUrl !== 'https://api.github.com';

  // Instructions for creating a token
  console.log(chalk.bold('Create a Personal Access Token:\n'));

  if (isEnterprise) {
    const domain = new URL(effectiveBaseUrl).hostname.replace('/api/v3', '');
    console.log(chalk.cyan(`1. Visit: https://${domain}/settings/tokens/new`));
  } else {
    console.log(chalk.cyan('1. Visit: https://github.com/settings/tokens/new'));
  }

  console.log(chalk.cyan('2. Give it a name (e.g., "GitHub Extractor")'));
  console.log(
    chalk.cyan('3. Select scopes: ' + chalk.bold('repo') + ' and ' + chalk.bold('read:org'))
  );
  console.log(chalk.cyan('4. Click "Generate token"'));
  console.log(chalk.cyan('5. Copy the token and paste it below\n'));

  if (isEnterprise) {
    console.log(
      chalk.yellow('Note: You may need to authorize the token for SAML SSO after creation\n')
    );
  }

  const answers = await inquirer.prompt([
    {
      type: 'password',
      name: 'token',
      message: 'Enter your Personal Access Token:',
      validate: (input) => {
        if (!input || input.trim().length === 0) {
          return 'Token is required';
        }
        if (input.trim().length < 20) {
          return 'Token seems too short. Please check and try again.';
        }
        return true;
      },
    },
  ]);

  const token = answers.token.trim();

  // Test the token
  console.log(chalk.gray('\nVerifying token...'));
  const octokit = createOctokit(token, baseUrl);

  try {
    const { data: user } = await octokit.users.getAuthenticated();
    console.log(chalk.green(`✓ Authenticated as ${chalk.bold(user.login)}`));

    // Save credentials
    config.set('token', token);
    if (baseUrl) {
      config.set('baseUrl', baseUrl);
    }

    return octokit;
  } catch (error: any) {
    if (error.status === 401) {
      throw new Error('Invalid token. Please check your token and try again.');
    }
    throw error;
  }
}

function createOctokit(token: string, baseUrl?: string): Octokit {
  return new Octokit({
    auth: token,
    baseUrl: baseUrl || 'https://api.github.com',
  });
}

export function clearAuth(): void {
  config.clear();
  console.log(chalk.green('✓ Authentication cleared'));
}

export function getAuthStatus(): void {
  const token = config.get('token');
  const baseUrl = config.get('baseUrl');

  if (token) {
    console.log(chalk.green('✓ Authenticated'));
    if (baseUrl) {
      console.log(chalk.gray(`  Base URL: ${baseUrl}`));
    }
  } else {
    console.log(chalk.yellow('✗ Not authenticated'));
  }
}
