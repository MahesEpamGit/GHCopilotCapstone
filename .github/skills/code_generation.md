# Code Generation Skill

## Purpose

Generate clean, secure, maintainable, testable, and production-ready application code that implements approved requirements and architecture.

## Capabilities

- Full-stack application development
- RESTful API implementation
- Database integration and migrations
- Frontend UI development
- Authentication and authorization implementation
- Input validation and data sanitization
- Centralized error handling
- Configuration management
- Logging and operational monitoring
- Focused unit, integration, and end-to-end testing
- Setup and deployment documentation

## Code Quality Standards

### Clean Code

- Use meaningful, domain-focused names
- Keep functions small and focused on one responsibility
- Avoid duplication through justified abstraction
- Separate public APIs, application logic, data access, and infrastructure
- Keep modules consistent in style and boundary design
- Remove dead code and avoid speculative abstractions
- Minimize function parameters and hidden state
- Prefer explicit values and types over clever control flow

### SOLID Principles

- **S - Single Responsibility:** Keep classes and functions focused on a single change reason.
- **O - Open/Closed:** Extend behavior through stable abstractions when appropriate.
- **L - Liskov Substitution:** Maintain substitutable behavior for interface implementations.
- **I - Interface Segmentation:** Avoid large, unused interfaces or modules.
- **D - Dependency Inversion:** Depend on abstractions at boundaries while keeping infrastructure replaceable.

Do not introduce interfaces or abstractions when the current design does not need or benefit from them.

### Error Handling

- Centralize HTTP error mapping
- Use typed or custom application errors
- Return safe client-facing messages
- Log diagnostics with request context
- Avoid leaking stack traces or secrets
- Validate resources and ownership before mutation
- Implement timeouts for external dependencies
- Clean up database clients and event handles
- Use `async`/`await` with consistent rejection handling
- Preserve original causes for internal logs where appropriate

Example application error:

```javascript
export class AppError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR', details) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}
```

Example Express error middleware:

```javascript
export function errorHandler(error, req, res, next) {
  const statusCode = error.statusCode || 500;
  const code = error.code || 'INTERNAL_ERROR';

  if (statusCode === 500) {
    console.error({
      message: error.message,
      requestId: req.requestId,
      stack: error.stack,
    });
  }

  res.status(statusCode).json({
    error: {
      code,
      message: statusCode === 500
        ? 'An unexpected error occurred.'
        : error.message,
      ...(error.details ? { details: error.details } : {}),
    },
  });
}
```

### Validation

- Validate at trust boundaries
- Use allowlists for accepted fields and values
- Validate type, format, length, range, and required fields
- Revalidate server-side even when clients validate
- Normalize data after validation
- Return field-specific, non-sensitive errors
- Enforce authorization independently from validation

Example route validation:

```javascript
import { body } from 'express-validator';

export const createUserValidation = [
  body('email')
    .isEmail()
    .isLength({ max: 320 })
    .normalizeEmail(),
  body('password')
    .isLength({ min: 12, max: 128 }),
];
```

### Comments

Use comments to explain:

- Non-obvious business or security rules
- Important trade-offs
- Complex algorithms or state transitions
- Compatibility constraints
- External API behavior

Avoid comments that repeat implementation syntax or self-explanatory names.

### Style

- Apply a consistent formatter and lint configuration
- Use semicolons and quote conventions consistently
- Prefer named exports for stable service APIs
- Keep environment-independent modules testable
- Use structured configuration rather than global mutation
- Export a clear application entry point

## Security Practices

### SQL Injection Prevention

- Use parameterized queries or a safe ORM API
- Never build SQL from unchecked request values
- Keep identifiers allowlisted
- Apply least-privilege database credentials
- Log parameter-safe database errors

Example:

```javascript
const result = await database.get(
  'SELECT id, email FROM users WHERE id = ?',
  [userId],
);
```

### XSS Prevention

- Encode untrusted output in the UI
- Avoid raw HTML and unsafe DOM APIs
- Sanitize rich text with a maintained allowlist implementation
- Return API JSON rather than interpolated HTML
- Apply a Content Security Policy

Example:

```javascript
// Prefer textContent over HTML for untrusted strings.
element.textContent = untrustedValue;
```

### CSRF Protection

- Use CSRF protection for cookie-authenticated browser state changes
- Prefer same-site cookies with appropriate `Secure` settings
- Validate origin or use a CSRF token when required
- Apply the selected mechanism consistently to state-changing routes

### Secure Password Storage

- Hash passwords with Argon2id or bcrypt
- Use a maintained implementation and current work-factor guidance
- Use unique salts automatically
- Never log or return password or password hash values
- Support safe password reset and account recovery flows

Example with Argon2:

```javascript
import argon2 from 'argon2';

const passwordHash = await argon2.hash(password);
const matches = await argon2.verify(passwordHash, password);
```

### JWT Security

- Use short-lived access tokens
- Validate issuer, audience, signature, expiration, and required claims
- Store signing secrets in environment-backed secret management
- Use secure refresh/session rotation if refresh tokens are needed
- Keep tokens out of URL query strings
- Do not place sensitive application data in the payload
- Prefer secure, HTTP-only, same-site cookies for browser JWT sessions when browser design supports them

### Secrets and Configuration

- Read secrets from environment variables or secret managers
- Never commit real credentials
- Provide safe placeholder values in `.env.example`
- Fail fast for missing required configuration
- Separate public and secret configuration
- Rotate secrets and avoid broad reusable credentials

Example configuration module:

```javascript
export const config = {
  port: Number(process.env.PORT || 3000),
  databaseUrl: requireEnvironment('DATABASE_URL'),
  jwtSecret: requireEnvironment('JWT_SECRET'),
};

function requireEnvironment(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}
```

### Rate Limiting

- Apply rate limits to authentication, reset, and public endpoints
- Use stable identity keys and proxy-aware configuration
- Return rate-limit headers and retry information
- Protect limits with distributed storage for multiple instances
- Avoid blocking legitimate operations by choosing measured thresholds

### HTTPS and Transport

- Enforce HTTPS in deployed environments
- Redirect HTTP only at the edge if appropriate
- Set secure cookie attributes
- Add security headers with a maintained middleware
- Use HSTS only after HTTPS coverage is reliable

Example:

```javascript
app.set('trust proxy', 1);
app.disable('x-powered-by');
```

### Additional Security Controls

- Apply authorization after authentication
- Validate ownership for object-level access
- Limit response fields to the minimum required
- Sanitize logs and audit events
- Use allowlists for redirects and outbound URLs
- Scan dependencies and apply supported updates
- Keep framework and runtime versions maintained

## Project Structure

Use separation of concerns and keep module responsibilities clear:

```text
src/
  App.js
  server.js
  api/
    routes/
    middleware/
  components/
  config/
  database/
  public/
  services/
  utils/
tests/
  fixtures/
  unit/
  integration/
  e2e/
  setup.js
```

Project conventions:

- Routes define HTTP mapping and validation
- Controllers or route handlers coordinate requests
- Services implement application behavior
- Repositories or models own persistence
- Middleware provides cross-cutting concerns
- Components render or manage UI behavior
- Configuration owns environment parsing
- Utilities contain small, reusable, side-effect-aware helpers

## Configuration Management

- Use environment-specific settings
- Validate configuration during startup
- Avoid using `NODE_ENV === 'production'` checks for required behavior
- Use a `.env.example` for local setup
- Never commit environment files containing real secrets
- Support safe container and deployment configuration
- Provide health and readiness signals

Example `.env.example`:

```dotenv
PORT=3000
NODE_ENV=development
DATABASE_PATH=./data/database.sqlite
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=15m
LOG_LEVEL=info
```

## Logging and Monitoring

- Use structured JSON logs in production
- Include request IDs and relevant operation IDs
- Log security and audit events with minimal necessary fields
- Redact passwords, tokens, secrets, and personal data
- Use health, readiness, and liveness endpoints as appropriate
- Collect latency, error rate, dependency health, and resource metrics
- Define alert thresholds from NFRs and operational baselines
- Avoid logging high-volume data at unsafe levels

Example request logging fields:

```text
timestamp, level, requestId, method, path, statusCode, durationMs, userId
```

## API Implementation

- Map HTTP routes to named handler modules
- Validate request bodies and parameters
- Use centralized error handling
- Apply authentication and authorization consistently
- Use parameterized queries
- Return stable status codes and response shapes
- Support pagination and bounded queries
- Use request timeouts and upstream timeouts

Example route:

```javascript
router.post(
  '/users',
  createUserValidation,
  asyncHandler(createUser),
);
```

## Database Integration

- Use the maintained `sqlite3` npm package
- Store the database in `data/database.sqlite`
- Create the `data/` directory and database file automatically on first run
- Use a single SQLite connection or a small, explicitly managed connection abstraction
- Apply migrations consistently
- Use transactions for atomic multi-row changes
- Add constraints at the database and application layers
- Add indexes based on query patterns
- Implement test database setup and cleanup safely
- Never expose raw SQL model behavior as an unrestricted API
- Configure busy timeouts and journal settings as needed for safe local concurrent access

## Frontend Implementation

- Keep components focused and reusable
- Separate presentation, state, and API access
- Validate user input with clear feedback
- Encode output and avoid `innerHTML`
- Handle loading, empty, error, and retry states
- Support keyboard navigation and accessible labels
- Avoid storing secrets or privileged configuration in the browser
- Provide clear loading and submitted states

## Technologies

- Node.js + Express (backend)
- SQLite (file-based database - no installation required)
- React or Vanilla JS (frontend)
- JWT (authentication if needed)
- Jest (testing)

## Database

- Use the `sqlite3` npm package
- Database file: `data/database.sqlite`
- Auto-create the database and required directories on first run
- No database server installation is needed
- This setup is ideal for local development and personal applications

Use the approved architecture stack where it differs from these defaults.

## Testing Expectations

- Unit test services, utilities, and isolated components
- Integration test API routes and database behavior
- Test authenticated and unauthorized paths
- Test validation and edge cases
- Test external failures and timeouts
- Keep tests independent and deterministic
- Reset shared state after each test
- Use fixtures or factories for repeatable data
- Avoid assertions on implementation details unless necessary

Example Jest test:

```javascript
describe('createUser', () => {
  it('creates a user with valid input', async () => {
    // Arrange
    const input = { email: 'user@example.com', password: 'ValidPass123!' };

    // Act
    const result = await createUser(input);

    // Assert
    expect(result.email).toBe(input.email);
  });

  it('rejects malformed email input', async () => {
    await expect(
      createUser({ email: 'invalid', password: 'ValidPass123!' }),
    ).rejects.toMatchObject({
      code: 'VALIDATION_ERROR',
    });
  });
});
```

## Package and Dependency Practices

- Maintain a lockfile
- Avoid unnecessary dependencies
- Pin supported version ranges or the lockfile
- Run dependency security checks
- Remove packages that are no longer used
- Define test, development, build, lint, and start scripts
- Separate runtime and development dependencies

Example scripts:

```json
{
  "scripts": {
    "start": "node src/server.js",
    "dev": "nodemon src/server.js",
    "test": "jest --runInBand",
    "test:coverage": "jest --coverage",
    "lint": "eslint src tests"
  }
}
```

## Output

Every implementation should include:

- Complete working application code in `src/`
- `package.json` with dependencies and scripts
- `.env.example` with safe placeholder values
- Setup and run instructions in `README.md`
- Database migrations or schema setup
- API documentation
- Security configuration
- Test setup and executable tests
- Implementation summary artifact

Before completion:

1. Verify that code matches the implementation plan.
2. Execute the smallest relevant test suite.
3. Confirm that configuration fails safely.
4. Remove secrets and generated artifacts.
5. Document known limitations and not-yet-implemented items.
