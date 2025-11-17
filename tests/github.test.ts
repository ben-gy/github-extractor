import { listOrgRepositories, verifyOrgAccess, SAMLAuthorizationError } from '../src/github';
jest.mock('ora', () => {
  return () => ({
    start: jest.fn().mockReturnThis(),
    succeed: jest.fn().mockReturnThis(),
    fail: jest.fn().mockReturnThis(),
    text: '',
  });
});

describe('GitHub Module', () => {
  let mockOctokit: any;

  beforeEach(() => {
    mockOctokit = {
      repos: {
        listForOrg: jest.fn(),
      },
      orgs: {
        get: jest.fn(),
      },
    };
  });

  describe('listOrgRepositories', () => {
    it('should fetch and return repositories', async () => {
      const mockRepos = [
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

      (mockOctokit.repos.listForOrg as jest.Mock).mockResolvedValueOnce({
        data: mockRepos,
      });

      const result = await listOrgRepositories(mockOctokit, 'test-org');

      expect(result).toHaveLength(2);
      expect(result[0].name).toBe('repo1');
      expect(result[1].name).toBe('repo2');
      expect(mockOctokit.repos.listForOrg).toHaveBeenCalledWith({
        org: 'test-org',
        per_page: 100,
        page: 1,
        sort: 'updated',
        direction: 'desc',
      });
    });

    it('should filter out repositories without clone URLs', async () => {
      const mockRepos = [
        {
          name: 'repo1',
          full_name: 'org/repo1',
          clone_url: 'https://github.com/org/repo1.git',
          ssh_url: 'git@github.com:org/repo1.git',
          description: 'Valid repo',
          private: false,
          size: 100,
          updated_at: '2024-01-01T00:00:00Z',
        },
        {
          name: 'repo2',
          full_name: 'org/repo2',
          clone_url: undefined,
          ssh_url: undefined,
          description: 'Invalid repo',
          private: false,
          size: 0,
          updated_at: '2024-01-01T00:00:00Z',
        },
      ];

      (mockOctokit.repos.listForOrg as jest.Mock).mockResolvedValueOnce({
        data: mockRepos,
      });

      const result = await listOrgRepositories(mockOctokit, 'test-org');

      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('repo1');
    });

    it('should throw SAMLAuthorizationError on SAML enforcement', async () => {
      const samlError = {
        status: 403,
        message: 'Resource protected by organization SAML enforcement',
      };

      (mockOctokit.repos.listForOrg as jest.Mock).mockRejectedValueOnce(samlError);

      await expect(listOrgRepositories(mockOctokit, 'test-org')).rejects.toThrow(
        SAMLAuthorizationError
      );
    });

    it('should throw error on 404', async () => {
      (mockOctokit.repos.listForOrg as jest.Mock).mockRejectedValueOnce({
        status: 404,
      });

      await expect(listOrgRepositories(mockOctokit, 'test-org')).rejects.toThrow(
        "Organization 'test-org' not found or you don't have access"
      );
    });
  });

  describe('verifyOrgAccess', () => {
    it('should return true if org is accessible', async () => {
      (mockOctokit.orgs.get as jest.Mock).mockResolvedValueOnce({
        data: { login: 'test-org' },
      });

      const result = await verifyOrgAccess(mockOctokit, 'test-org');

      expect(result).toBe(true);
      expect(mockOctokit.orgs.get).toHaveBeenCalledWith({ org: 'test-org' });
    });

    it('should return false if org is not found', async () => {
      (mockOctokit.orgs.get as jest.Mock).mockRejectedValueOnce({
        status: 404,
      });

      const result = await verifyOrgAccess(mockOctokit, 'test-org');

      expect(result).toBe(false);
    });

    it('should throw SAMLAuthorizationError on SAML enforcement', async () => {
      (mockOctokit.orgs.get as jest.Mock).mockRejectedValueOnce({
        status: 403,
        message: 'Resource protected by organization SAML enforcement',
      });

      await expect(verifyOrgAccess(mockOctokit, 'test-org')).rejects.toThrow(
        SAMLAuthorizationError
      );
    });
  });

  describe('SAMLAuthorizationError', () => {
    it('should create error with correct message and org', () => {
      const error = new SAMLAuthorizationError('test-org');

      expect(error.message).toBe('SAML SSO authorization required for organization: test-org');
      expect(error.org).toBe('test-org');
      expect(error.name).toBe('SAMLAuthorizationError');
    });
  });
});
