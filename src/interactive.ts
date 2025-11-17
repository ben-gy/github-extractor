import inquirer from 'inquirer';
import { Repository } from './github';
import chalk from 'chalk';

export async function selectRepositories(repositories: Repository[]): Promise<Repository[]> {
  if (repositories.length === 0) {
    console.log(chalk.yellow('No repositories found'));
    return [];
  }

  const choices = repositories.map((repo) => ({
    name: formatRepoChoice(repo),
    value: repo.name,
    short: repo.name,
  }));

  const answers = await inquirer.prompt([
    {
      type: 'checkbox',
      name: 'selectedRepos',
      message: 'Select repositories to download (use space to select, enter to confirm):',
      choices,
      pageSize: 15,
      loop: false,
      validate: (answer) => {
        if (answer.length === 0) {
          return 'You must select at least one repository';
        }
        return true;
      },
    },
  ]);

  const selectedNames = new Set(answers.selectedRepos);
  return repositories.filter((repo) => selectedNames.has(repo.name));
}

export async function confirmDownloadAll(count: number): Promise<boolean> {
  const answer = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'confirmed',
      message: `Download all ${count} repositories?`,
      default: true,
    },
  ]);

  return answer.confirmed;
}

export async function getDownloadOptions(): Promise<{
  outputDir: string;
  useSSH: boolean;
  depth?: number;
}> {
  const answers = await inquirer.prompt([
    {
      type: 'input',
      name: 'outputDir',
      message: 'Output directory:',
      default: './repositories',
    },
    {
      type: 'list',
      name: 'protocol',
      message: 'Clone protocol:',
      choices: [
        { name: 'HTTPS (recommended)', value: 'https' },
        { name: 'SSH', value: 'ssh' },
      ],
      default: 'https',
    },
    {
      type: 'confirm',
      name: 'shallowClone',
      message: 'Use shallow clone (faster, less history)?',
      default: false,
    },
  ]);

  return {
    outputDir: answers.outputDir,
    useSSH: answers.protocol === 'ssh',
    depth: answers.shallowClone ? 1 : undefined,
  };
}

function formatRepoChoice(repo: Repository): string {
  const privacy = repo.private ? chalk.red('🔒') : chalk.green('🔓');
  const desc = repo.description
    ? chalk.gray(` - ${repo.description.slice(0, 60)}${repo.description.length > 60 ? '...' : ''}`)
    : '';
  return `${privacy} ${chalk.bold(repo.name)}${desc}`;
}
