import { Octokit } from '@octokit/rest';
import chalk from 'chalk';
import ora from 'ora';

export interface Repository {
  name: string;
  full_name: string;
  clone_url: string;
  ssh_url: string;
  description: string | null;
  private: boolean;
  size: number;
  updated_at: string;
}

export async function listOrgRepositories(octokit: Octokit, org: string): Promise<Repository[]> {
  const spinner = ora(`Fetching repositories from ${org}...`).start();

  try {
    const repositories: Repository[] = [];
    let page = 1;
    const perPage = 100;
    let hasMore = true;

    while (hasMore) {
      const { data } = await octokit.repos.listForOrg({
        org,
        per_page: perPage,
        page,
        sort: 'updated',
        direction: 'desc',
      });

      if (data.length === 0) {
        hasMore = false;
        break;
      }

      repositories.push(
        ...data
          .filter((repo) => repo.clone_url && repo.ssh_url)
          .map((repo) => ({
            name: repo.name,
            full_name: repo.full_name,
            clone_url: repo.clone_url!,
            ssh_url: repo.ssh_url!,
            description: repo.description,
            private: repo.private,
            size: repo.size || 0,
            updated_at: repo.updated_at || '',
          }))
      );

      spinner.text = `Fetched ${repositories.length} repositories...`;

      if (data.length < perPage) {
        hasMore = false;
      } else {
        page++;
      }
    }

    spinner.succeed(chalk.green(`Found ${repositories.length} repositories`));
    return repositories;
  } catch (error: any) {
    spinner.fail(chalk.red('Failed to fetch repositories'));

    if (error.status === 404) {
      throw new Error(`Organization '${org}' not found or you don't have access`);
    } else if (error.status === 401) {
      throw new Error('Authentication failed. Please run: gh-extract login');
    } else if (error.status === 403 && error.message?.includes('SAML')) {
      throw new SAMLAuthorizationError(org);
    }

    throw error;
  }
}

export async function verifyOrgAccess(octokit: Octokit, org: string): Promise<boolean> {
  try {
    await octokit.orgs.get({ org });
    return true;
  } catch (error: any) {
    if (error.status === 404) {
      return false;
    }
    if (error.status === 403 && error.message?.includes('SAML')) {
      throw new SAMLAuthorizationError(org);
    }
    throw error;
  }
}

export class SAMLAuthorizationError extends Error {
  constructor(public org: string) {
    super(`SAML SSO authorization required for organization: ${org}`);
    this.name = 'SAMLAuthorizationError';
  }
}
