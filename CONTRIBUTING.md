# Contributing to GitHub Extractor

First off, thank you for considering contributing to GitHub Extractor! It's people like you that make this tool better for everyone.

## 🤖 AI-Assisted Development

This project was initially developed with AI assistance (Claude by Anthropic). We welcome both human and AI-assisted contributions!

## Code of Conduct

This project and everyone participating in it is governed by respect, kindness, and collaboration. Please be welcoming and constructive.

## How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check existing issues. When creating a bug report, include as many details as possible:

- **Use a clear and descriptive title**
- **Describe the exact steps to reproduce the problem**
- **Provide specific examples**
- **Describe the behavior you observed and what you expected**
- **Include screenshots if relevant**
- **Include your environment details:**
  - OS and version
  - Node.js version (`node --version`)
  - GitHub Extractor version (`gh-extract --version`)

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion:

- **Use a clear and descriptive title**
- **Provide a step-by-step description of the suggested enhancement**
- **Provide specific examples to demonstrate the steps**
- **Describe the current behavior and expected behavior**
- **Explain why this enhancement would be useful**

### Pull Requests

1. **Fork the repo** and create your branch from `main`
2. **Make your changes**
3. **Add tests** if you've added code that should be tested
4. **Ensure the test suite passes** (`npm test`)
5. **Ensure code follows style guidelines** (`npm run lint`)
6. **Format your code** (`npm run format`)
7. **Write a clear commit message**
8. **Open a Pull Request**

## Development Setup

```bash
# Clone your fork
git clone https://github.com/your-username/github-extractor.git
cd github-extractor

# Install dependencies
npm install

# Run tests
npm test

# Run in development
npm run dev -- extract test-org

# Build
npm run build

# Link for local testing
npm link
```

## Development Workflow

1. **Create a branch:**
   ```bash
   git checkout -b feature/my-feature
   # or
   git checkout -b fix/issue-123
   ```

2. **Make your changes**

3. **Run tests:**
   ```bash
   npm test
   npm run lint
   npm run format:check
   ```

4. **Commit your changes:**
   ```bash
   git add .
   git commit -m "feat: add amazing feature"
   ```

   We follow [Conventional Commits](https://www.conventionalcommits.org/):
   - `feat:` - New feature
   - `fix:` - Bug fix
   - `docs:` - Documentation changes
   - `test:` - Test changes
   - `refactor:` - Code refactoring
   - `chore:` - Maintenance tasks

5. **Push to your fork:**
   ```bash
   git push origin feature/my-feature
   ```

6. **Open a Pull Request**

## Code Style

We use ESLint and Prettier for code quality and formatting:

```bash
# Check linting
npm run lint

# Auto-fix linting issues
npm run lint:fix

# Format code
npm run format

# Check formatting
npm run format:check
```

## Testing

- Write tests for new features
- Maintain or improve code coverage
- Run the full test suite before submitting PRs

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## Project Structure

```
github-extractor/
├── src/
│   ├── index.ts          # CLI entry point
│   ├── auth.ts           # Authentication logic
│   ├── github.ts         # GitHub API interactions
│   ├── download.ts       # Repository cloning
│   └── interactive.ts    # Interactive prompts
├── tests/
│   ├── github.test.ts
│   └── download.test.ts
├── dist/                 # Compiled JavaScript (generated)
└── package.json
```

## Adding New Features

When adding new features:

1. **Discuss first** - Open an issue to discuss your idea
2. **Write tests** - Test-driven development is encouraged
3. **Update documentation** - Keep README.md up to date
4. **Consider backward compatibility**
5. **Update CHANGELOG** - Document your changes

## Documentation

- Keep README.md up to date
- Add JSDoc comments for public APIs
- Update help text if adding CLI options
- Include examples where helpful

## AI-Assisted Contributions

If you used AI assistance (like Claude, ChatGPT, Copilot) for your contribution:

- ✅ This is perfectly fine and welcome!
- ✅ Please review and test AI-generated code thoroughly
- ✅ Ensure code meets our quality standards
- ℹ️ Optional: Mention AI assistance in PR description

## Git Commit Messages

- Use the present tense ("Add feature" not "Added feature")
- Use the imperative mood ("Move cursor to..." not "Moves cursor to...")
- Limit the first line to 72 characters or less
- Reference issues and pull requests liberally after the first line

Example:
```
feat: add support for parallel repository cloning

- Implement worker pool for concurrent clones
- Add --parallel flag with configurable workers
- Update progress indicators for parallel operations

Closes #123
```

## Release Process

(For maintainers)

1. Update version in `package.json`
2. Update CHANGELOG.md
3. Commit changes: `git commit -m "chore: release v1.2.0"`
4. Tag release: `git tag v1.2.0`
5. Push: `git push && git push --tags`
6. Create GitHub release
7. Publish to npm: `npm publish`

## Questions?

Feel free to open an issue with your question or reach out through GitHub Discussions.

## Recognition

Contributors will be recognized in:
- README.md acknowledgments
- GitHub contributors page
- Release notes

Thank you for contributing! 🎉
