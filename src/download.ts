import simpleGit, { SimpleGit } from 'simple-git';
import { Repository } from './github';
import chalk from 'chalk';
import ora from 'ora';
import * as fs from 'fs';
import * as path from 'path';

export interface DownloadOptions {
  outputDir: string;
  useSSH?: boolean;
  depth?: number;
}

export async function downloadRepositories(
  repositories: Repository[],
  options: DownloadOptions
): Promise<void> {
  const { outputDir, useSSH = false, depth } = options;

  // Create output directory if it doesn't exist
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  console.log(chalk.blue(`\nDownloading ${repositories.length} repositories to: ${outputDir}\n`));

  let successful = 0;
  let failed = 0;
  const errors: { repo: string; error: string }[] = [];

  for (let i = 0; i < repositories.length; i++) {
    const repo = repositories[i];
    const spinner = ora(`[${i + 1}/${repositories.length}] Cloning ${repo.name}...`).start();

    try {
      const repoPath = path.join(outputDir, repo.name);

      // Check if repository already exists
      if (fs.existsSync(repoPath)) {
        spinner.warn(chalk.yellow(`${repo.name} already exists, skipping`));
        continue;
      }

      const git: SimpleGit = simpleGit();
      const cloneUrl = useSSH ? repo.ssh_url : repo.clone_url;

      const cloneOptions: string[] = [];
      if (depth) {
        cloneOptions.push(`--depth=${depth}`);
      }

      await git.clone(cloneUrl, repoPath, cloneOptions);

      spinner.succeed(chalk.green(`${repo.name} cloned successfully`));
      successful++;
    } catch (error: any) {
      spinner.fail(chalk.red(`Failed to clone ${repo.name}`));
      failed++;
      errors.push({
        repo: repo.name,
        error: error.message,
      });
    }
  }

  // Summary
  console.log(chalk.bold('\n=== Download Summary ==='));
  console.log(chalk.green(`✓ Successful: ${successful}`));
  if (failed > 0) {
    console.log(chalk.red(`✗ Failed: ${failed}`));
    console.log(chalk.yellow('\nFailed repositories:'));
    errors.forEach(({ repo, error }) => {
      console.log(chalk.red(`  - ${repo}: ${error}`));
    });
  }
}

export async function downloadRepository(
  repository: Repository,
  options: DownloadOptions
): Promise<void> {
  return downloadRepositories([repository], options);
}
