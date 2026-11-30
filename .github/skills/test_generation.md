# Test Generation Skill

## Purpose

Generate comprehensive, maintainable, deterministic test suites that validate implementation behavior, protect requirements, and provide useful evidence for release decisions.

## Capabilities

- Unit test generation
- Integration test generation
- End-to-end test generation
- Test data and fixture creation
- Test coverage analysis
- Requirements and acceptance-criteria validation
- API testing
- UI and accessibility testing
- Authentication and authorization testing
- Failure, timeout, and retry testing
- Test environment setup and cleanup

## Testing Frameworks

- Jest for unit and integration testing
- Supertest for HTTP API testing
- React Testing Library for React UI testing
- Playwright or Cypress for end-to-end browser testing
- Jest coverage tooling for coverage reports
- Database test containers or controlled database doubles when full database integration is unavailable

Use an existing repository test framework when it already provides a stable convention.

## Test Types

### Unit Tests

Test individual functions, methods, components, validation rules, and pure or isolated services.

Include:

- Normal and alternate paths
- Boundary values
- Invalid inputs
- Empty and missing values
- Error propagation
- Mocked dependency behavior
- Fast execution

Example Jest unit test:

```javascript
describe('calculateDiscount', () => {
  it('applies ten percent to an eligible order', () => {
    // Arrange
    const orderTotal = 100;
    const eligible = true;

    // Act
    const discount = calculateDiscount(orderTotal, eligible);

    // Assert
    expect(discount).toBe(10);
  });

  it('returns zero for an ineligible order', () => {
    expect(calculateDiscount(100, false)).toBe(0);
  });

  it('rejects a negative order total', () => {
    expect(() => calculateDiscount(-1, true)).toThrow('Order total must not be negative');
  });
});
```

Mock only the dependency needed for the unit behavior:

```javascript
const saveUser = jest.fn();
const result = await userService.create(
  { email: 'user@example.com' },
  { saveUser },
);

expect(saveUser).toHaveBeenCalledWith(
  expect.objectContaining({ email: 'user@example.com' }),
);
```

### Integration Tests

Test interactions among application modules, API endpoints, middleware, services, and databases.

Include:

- API route and status-code behavior
- Request validation
- Authentication and authorization
- Database inserts, updates, reads, transactions, and constraints
- Service interactions
- External dependency contracts
- Error mapping and cleanup

Example Supertest API test:

```javascript
describe('POST /v1/users', () => {
  it('creates a valid user', async () => {
    // Arrange
    const input = {
      email: 'new.user@example.com',
      password: 'ValidPassword123!',
    };

    // Act
    const response = await request(app)
      .post('/v1/users')
      .send(input);

    // Assert
    expect(response.status).toBe(201);
    expect(response.body).toEqual(
      expect.objectContaining({
        id: expect.any(String),
        email: input.email,
      }),
    );
  });

  it('rejects a duplicate email', async () => {
    await request(app)
      .post('/v1/users')
      .send({
        email: 'existing@example.com',
        password: 'ValidPassword123!',
      });

    const response = await request(app)
      .post('/v1/users')
      .send({
        email: 'existing@example.com',
        password: 'ValidPassword123!',
      });

    expect(response.status).toBe(409);
  });
});
```

For database tests:

- Use a dedicated test schema or database
- Apply migrations before the suite
- Reset data between tests
- Use transactions or cleanup hooks
- Never run integration tests against production
- Validate constraints and rollback behavior

### End-to-End Tests

Test complete user flows through real UI and API boundaries.

Include:

- Primary and fallback user journeys
- Authentication and session behavior
- Realistic data setup
- Browser navigation and form submission
- Success, validation, and failure states
- Responsive or accessibility-critical flows where required

Example Playwright test:

```javascript
test('user creates a new order', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('buyer@example.com');
  await page.getByLabel('Password').fill('ValidPassword123!');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await page.goto('/orders/new');
  await page.getByLabel('Product').fill('Sample product');
  await page.getByRole('button', { name: 'Create order' }).click();

  await expect(
    page.getByText('Order created successfully'),
  ).toBeVisible();
});
```

Keep end-to-end tests focused; do not duplicate every unit or API validation in the browser.

## Test Structure

```text
tests/
  setup.js
  fixtures/
    users.js
    orders.js
  unit/
    services/
    utils/
    components/
  integration/
    api/
    database/
  e2e/
    user-flows.spec.js
```

Example `tests/setup.js`:

```javascript
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-only-secret-at-least-32-characters';

afterAll(async () => {
  // Close server, database pool, or external test resources when applicable.
});
```

## Test Data and Fixtures

- Use named factories or fixture builders
- Generate unique values for independent tests
- Keep secrets and sensitive values fictional
- Freeze time only with controlled mocks
- Separate reusable fixture data from test mutations
- Avoid fixtures that depend on shared database state
- Include both valid and invalid examples

Example fixture factory:

```javascript
export function createUserFixture(overrides = {}) {
  return {
    email: `user-${Date.now()}-${Math.random()}@example.com`,
    password: 'ValidPassword123!',
    role: 'user',
    ...overrides,
  };
}
```

## Test Structure: AAA Pattern

1. **Arrange:** Set up test data and environment
2. **Act:** Execute the code being tested
3. **Assert:** Verify the expected outcome

Use comments or visual spacing to make AAA structure obvious.

Example:

```javascript
test('rejects duplicate submissions', async () => {
  // Arrange
  const requestBody = { productId: 'product-1' };
  await createOrderFixture(requestBody);

  // Act
  const response = await request(app)
    .post('/v1/orders')
    .send(requestBody);

  // Assert
  expect(response.status).toBe(409);
  expect(response.body.error.code).toBe('CONFLICT');
});
```

## Test Case Design

For every requirement or acceptance criterion, determine:

- Happy path
- Alternative path
- Validation and boundary path
- Authorization path
- Failure path
- Recovery or retry path, if applicable

Use a traceable test table:

| Test ID | Requirement | Level | Scenario | Expected Result |
|---|---|---|---|---|
| TEST-001 | FR-1 / AC-1 | Unit | Valid input | Behavior succeeds |
| TEST-002 | FR-1 / AC-1 | Unit | Invalid input | Validation error |
| TEST-003 | FR-1 / AC-1 | Integration | Unauthorized actor | `403` response |

## Best Practices

- Use descriptive test names
- Test one behavior per test
- Prefer focused assertions
- Keep tests independent and avoid shared mutable state
- Test positive and negative cases
- Mock external dependencies at the correct boundary
- Use test fixtures for repeatable data
- Clean up resources, servers, records, timers, and mocks
- Avoid fixed sleeps and timing-dependent assertions
- Prevent tests from calling production services
- Keep test setup near the relevant suite
- Assert public behavior rather than private implementation details
- Make failures identify the violated requirement or behavior
- Keep tests fast and execute broad suites by level

## Coverage Goals

Target thresholds:

- Statement coverage: greater than 80%
- Branch coverage: greater than 75%
- Function coverage: greater than 90%
- Line coverage: greater than 80%

Coverage is evidence, not the sole quality measure. Prioritize critical security, authorization, validation, error, and business-rule paths even if average coverage is high.

Example Jest coverage configuration:

```javascript
module.exports = {
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/public/**',
  ],
  coverageThreshold: {
    global: {
      statements: 80,
      branches: 75,
      functions: 90,
      lines: 80,
    },
  },
};
```

## Mocking and Isolation

Mock:

- External API calls
- Network failures
- Time and timers
- Email or notification providers
- Payment and identity providers
- File systems only when testing isolated logic

Do not mock behavior that the integration test should validate.

Example:

```javascript
jest.mock('../src/services/emailService.js', () => ({
  sendWelcomeEmail: jest.fn().mockResolvedValue(undefined),
}));
```

Restore mocks after each test:

```javascript
beforeEach(() => {
  jest.clearAllMocks();
});

afterAll(() => {
  jest.restoreAllMocks();
});
```

## Testing Security

Include tests for:

- Missing or malformed authentication
- Expired or invalid tokens
- Unauthorized roles
- Cross-user resource access
- Tenant isolation
- Invalid and oversized input
- SQL injection-style payloads
- XSS-style payloads
- CSRF behavior where browser cookies are used
- Sensitive fields omitted from responses
- Safe error responses
- Rate limiting and lockout behavior where applicable

Example:

```javascript
it('returns 403 when a user accesses another users order', async () => {
  const response = await request(app)
    .get('/v1/orders/other-user-order')
    .set('Authorization', `Bearer ${userToken}`);

  expect(response.status).toBe(403);
});
```

## Test Execution

Recommended package scripts:

```json
{
  "scripts": {
    "test": "jest --runInBand",
    "test:unit": "jest tests/unit --runInBand",
    "test:integration": "jest tests/integration --runInBand",
    "test:e2e": "playwright test",
    "test:coverage": "jest --coverage --runInBand"
  }
}
```

## Coverage Reports

Configure output for review-friendly evidence:

- Text summary in console
- LCOV or JSON for tooling
- HTML report for local inspection

Example scripts:

```json
{
  "scripts": {
    "coverage:text": "jest --coverage --coverageReporters=text",
    "coverage:html": "jest --coverage --coverageReporters=html"
  }
}
```

## Output

The test-generation activity should produce:

- Test files under `tests/unit/`, `tests/integration/`, and `tests/e2e/`
- Shared setup in `tests/setup.js`
- Reusable fixtures under `tests/fixtures/`
- Test configuration and package scripts
- Unit, integration, and end-to-end test evidence
- Coverage reports
- Requirements-to-test traceability
- Defects found and unresolved validation gaps
