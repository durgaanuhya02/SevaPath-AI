# Contributing to SevaPath

Thank you for your interest in contributing to SevaPath! This document provides guidelines and information for contributors.

## 🤝 Code of Conduct

By participating in this project, you agree to abide by our Code of Conduct:
- Be respectful and inclusive
- Focus on constructive feedback
- Help create a welcoming environment for all contributors
- Report any unacceptable behavior to the maintainers

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- Python 3.8+ (for AI service)
- Git
- Basic knowledge of React, Node.js, and Python

### Development Setup

1. **Fork the Repository**
   ```bash
   # Fork the repo on GitHub, then clone your fork
   git clone https://github.com/YOUR_USERNAME/sevapath.git
   cd sevapath
   ```

2. **Install Dependencies**
   ```bash
   # Backend
   cd backend && npm install
   
   # Frontend
   cd ../frontend && npm install
   
   # AI Service
   cd ../ai-service && pip install -r requirements.txt
   ```

3. **Environment Setup**
   ```bash
   # Copy environment files
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```

4. **Start Development Servers**
   ```bash
   # Terminal 1 - Backend
   cd backend && npm run dev
   
   # Terminal 2 - Frontend
   cd frontend && npm start
   
   # Terminal 3 - AI Service
   cd ai-service && python app.py
   ```

## 📝 Development Guidelines

### Branch Naming Convention
- `feature/feature-name` - New features
- `bugfix/issue-description` - Bug fixes
- `hotfix/critical-fix` - Critical production fixes
- `docs/documentation-update` - Documentation changes

### Commit Message Format
```
type(scope): description

[optional body]

[optional footer]
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples:**
```
feat(auth): add multi-factor authentication
fix(grievance): resolve submission validation error
docs(readme): update installation instructions
```

### Code Style Guidelines

#### TypeScript/JavaScript
- Use TypeScript for all new code
- Follow ESLint configuration
- Use meaningful variable and function names
- Add JSDoc comments for public APIs
- Prefer functional components with hooks

#### Python
- Follow PEP 8 style guide
- Use type hints where applicable
- Add docstrings for functions and classes
- Use meaningful variable names

#### CSS/Styling
- Use Tailwind CSS classes
- Follow mobile-first responsive design
- Maintain consistent spacing and colors
- Use semantic HTML elements

## 🧪 Testing

### Running Tests
```bash
# Backend tests
cd backend && npm test

# Frontend tests
cd frontend && npm test

# AI service tests
cd ai-service && python -m pytest
```

### Test Requirements
- Write unit tests for new functions
- Add integration tests for API endpoints
- Test responsive design on multiple devices
- Verify accessibility compliance

## 📋 Pull Request Process

1. **Create Feature Branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make Changes**
   - Follow coding guidelines
   - Add tests for new functionality
   - Update documentation if needed

3. **Test Your Changes**
   ```bash
   # Run all tests
   npm test
   
   # Check code style
   npm run lint
   
   # Build project
   npm run build
   ```

4. **Commit Changes**
   ```bash
   git add .
   git commit -m "feat(scope): description"
   ```

5. **Push to Fork**
   ```bash
   git push origin feature/your-feature-name
   ```

6. **Create Pull Request**
   - Use the PR template
   - Provide clear description
   - Link related issues
   - Add screenshots for UI changes

### PR Review Checklist
- [ ] Code follows style guidelines
- [ ] Tests pass and coverage is maintained
- [ ] Documentation is updated
- [ ] No breaking changes (or properly documented)
- [ ] Security considerations addressed
- [ ] Performance impact considered

## 🐛 Bug Reports

### Before Submitting
- Check existing issues
- Try to reproduce the bug
- Gather relevant information

### Bug Report Template
```markdown
**Bug Description**
Clear description of the bug

**Steps to Reproduce**
1. Go to '...'
2. Click on '...'
3. See error

**Expected Behavior**
What should happen

**Actual Behavior**
What actually happens

**Environment**
- OS: [e.g., Windows 10]
- Browser: [e.g., Chrome 91]
- Version: [e.g., 1.0.0]

**Screenshots**
If applicable, add screenshots
```

## 💡 Feature Requests

### Feature Request Template
```markdown
**Feature Description**
Clear description of the feature

**Problem Statement**
What problem does this solve?

**Proposed Solution**
How should this work?

**Alternatives Considered**
Other solutions you've considered

**Additional Context**
Any other relevant information
```

## 🏗️ Architecture Guidelines

### Frontend Structure
```
frontend/src/
├── components/     # Reusable UI components
├── pages/         # Page components
├── hooks/         # Custom React hooks
├── contexts/      # React contexts
├── utils/         # Utility functions
├── types/         # TypeScript type definitions
└── styles/        # Global styles
```

### Backend Structure
```
backend/src/
├── controllers/   # Request handlers
├── middleware/    # Express middleware
├── routes/        # API routes
├── services/      # Business logic
├── config/        # Configuration files
├── utils/         # Utility functions
└── types/         # TypeScript types
```

### Database Guidelines
- Use meaningful table and column names
- Add proper indexes for performance
- Include migration scripts
- Document schema changes

## 🔒 Security Guidelines

### Security Checklist
- [ ] Validate all user inputs
- [ ] Use parameterized queries
- [ ] Implement proper authentication
- [ ] Add rate limiting
- [ ] Sanitize output data
- [ ] Use HTTPS in production
- [ ] Keep dependencies updated

### Reporting Security Issues
- **DO NOT** create public issues for security vulnerabilities
- Email security@sevapath.gov.in with details
- Include steps to reproduce
- Allow time for fix before disclosure

## 📚 Documentation

### Documentation Standards
- Keep README.md updated
- Document API endpoints
- Add inline code comments
- Update deployment guides
- Include examples and tutorials

### API Documentation
- Use OpenAPI/Swagger specifications
- Include request/response examples
- Document error codes
- Provide authentication details

## 🎯 Project Priorities

### High Priority
- Security and data protection
- Performance optimization
- Accessibility compliance
- Mobile responsiveness
- Government compliance

### Medium Priority
- New features and enhancements
- Developer experience improvements
- Testing coverage
- Documentation updates

### Low Priority
- Code refactoring
- Style improvements
- Non-critical bug fixes

## 🏆 Recognition

Contributors will be recognized in:
- README.md contributors section
- Release notes
- Project documentation
- Annual contributor awards

## 📞 Getting Help

### Community Support
- GitHub Discussions for questions
- Stack Overflow with `sevapath` tag
- Discord community server

### Maintainer Contact
- Email: maintainers@sevapath.gov.in
- GitHub: @sevapath-maintainers

## 📄 License

By contributing to SevaPath, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to SevaPath! Together, we're building better digital governance for India. 🇮🇳