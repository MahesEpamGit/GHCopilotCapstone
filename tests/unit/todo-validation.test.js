const { ApiError, validateBody, validateId } = require('../../src/api/routes/todos');

describe('todo input validation', () => {
  test('accepts a safe positive integer ID', () => {
    expect(validateId('42')).toBe(42);
  });

  test.each(['0', '-1', '1.2', 'abc', '9007199254740992'])('rejects invalid ID %s', (value) => {
    expect(() => validateId(value)).toThrow(ApiError);
  });

  test('accepts fields at their allowed boundaries', () => {
    expect(validateBody({
      title: ` ${'t'.repeat(198)} `,
      description: 'd'.repeat(2000),
      priority: 'low',
      completed: false,
    })).toHaveProperty('completed', false);
  });

  test.each([
    [{ title: '  ' }, 'INVALID_TITLE'],
    [{ title: 't'.repeat(201) }, 'INVALID_TITLE'],
    [{ description: 'd'.repeat(2001) }, 'INVALID_DESCRIPTION'],
    [{ priority: 'urgent' }, 'INVALID_PRIORITY'],
    [{ completed: 'true' }, 'INVALID_COMPLETION'],
    [{ unexpected: true }, 'UNKNOWN_FIELD'],
    [[], 'INVALID_BODY'],
  ])('rejects invalid body %p', (body, code) => {
    expect(() => validateBody(body)).toThrow(expect.objectContaining({ code }));
  });
});
