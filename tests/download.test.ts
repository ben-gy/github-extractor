import { downloadRepositories } from '../src/download';
import { Repository } from '../src/github';
import * as fs from 'fs';
import simpleGit from 'simple-git';

// Mock dependencies
jest.mock('fs');
jest.mock('simple-git');
jest.mock('ora', () => {
  return () => ({
    start: jest.fn().mockReturnThis(),
    succeed: jest.fn().mockReturnThis(),
    fail: jest.fn().mockReturnThis(),
    warn: jest.fn().mockReturnThis(),
  });
});

describe('Download Module', () => {
  const mockRepos: Repository[] = [
    {
      name: 'repo1',
      full_name: 'org/repo1',
      clone_url: 'https://github.com/org/repo1.git',
      ssh_url: 'git@github.com:org/repo1.git',
      description: 'Test repo 1',
      private: false,
      size: 100,
      updated_at: '2024-01-01T00:00:00Z',
    },
    {
      name: 'repo2',
      full_name: 'org/repo2',
      clone_url: 'https://github.com/org/repo2.git',
      ssh_url: 'git@github.com:org/repo2.git',
      description: 'Test repo 2',
      private: true,
      size: 200,
      updated_at: '2024-01-02T00:00:00Z',
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    (fs.existsSync as jest.Mock).mockReturnValue(false);
    (fs.mkdirSync as jest.Mock).mockImplementation(() => undefined);

    const mockGit = {
      clone: jest.fn().mockResolvedValue(undefined),
    };
    (simpleGit as jest.Mock).mockReturnValue(mockGit);
  });

  it('should create output directory if it does not exist', async () => {
    (fs.existsSync as jest.Mock).mockReturnValue(false);

    await downloadRepositories(mockRepos, { outputDir: './test-repos' });

    expect(fs.mkdirSync).toHaveBeenCalledWith('./test-repos', { recursive: true });
  });

  it('should skip existing repositories', async () => {
    (fs.existsSync as jest.Mock)
      .mockReturnValueOnce(true) // output dir exists
      .mockReturnValueOnce(true); // repo1 exists

    const mockGit = {
      clone: jest.fn().mockResolvedValue(undefined),
    };
    (simpleGit as jest.Mock).mockReturnValue(mockGit);

    await downloadRepositories([mockRepos[0]], { outputDir: './test-repos' });

    expect(mockGit.clone).not.toHaveBeenCalled();
  });

  it('should clone repositories with HTTPS by default', async () => {
    const mockGit = {
      clone: jest.fn().mockResolvedValue(undefined),
    };
    (simpleGit as jest.Mock).mockReturnValue(mockGit);

    await downloadRepositories([mockRepos[0]], { outputDir: './test-repos' });

    expect(mockGit.clone).toHaveBeenCalledWith(
      'https://github.com/org/repo1.git',
      expect.stringContaining('repo1'),
      []
    );
  });

  it('should clone repositories with SSH when specified', async () => {
    const mockGit = {
      clone: jest.fn().mockResolvedValue(undefined),
    };
    (simpleGit as jest.Mock).mockReturnValue(mockGit);

    await downloadRepositories([mockRepos[0]], {
      outputDir: './test-repos',
      useSSH: true,
    });

    expect(mockGit.clone).toHaveBeenCalledWith(
      'git@github.com:org/repo1.git',
      expect.stringContaining('repo1'),
      []
    );
  });

  it('should perform shallow clone when depth is specified', async () => {
    const mockGit = {
      clone: jest.fn().mockResolvedValue(undefined),
    };
    (simpleGit as jest.Mock).mockReturnValue(mockGit);

    await downloadRepositories([mockRepos[0]], {
      outputDir: './test-repos',
      depth: 1,
    });

    expect(mockGit.clone).toHaveBeenCalledWith(
      'https://github.com/org/repo1.git',
      expect.stringContaining('repo1'),
      ['--depth=1']
    );
  });

  it('should handle clone errors gracefully', async () => {
    const mockGit = {
      clone: jest.fn().mockRejectedValue(new Error('Clone failed')),
    };
    (simpleGit as jest.Mock).mockReturnValue(mockGit);

    // Should not throw
    await expect(
      downloadRepositories([mockRepos[0]], { outputDir: './test-repos' })
    ).resolves.not.toThrow();
  });
});
