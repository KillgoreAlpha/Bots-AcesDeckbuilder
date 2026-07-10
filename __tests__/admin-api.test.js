const { parseErrorMessage } = require('../lib/adminApi');

function mockResponse(bodyText) {
  return { text: () => Promise.resolve(bodyText) };
}

describe('parseErrorMessage', () => {
  it('extracts the error field from a JSON error response', async () => {
    const res = mockResponse(JSON.stringify({ error: 'Cannot demote yourself' }));
    await expect(parseErrorMessage(res)).resolves.toBe('Cannot demote yourself');
  });

  it('falls back to the raw text when the body is not JSON', async () => {
    const res = mockResponse('Internal Server Error');
    await expect(parseErrorMessage(res)).resolves.toBe('Internal Server Error');
  });

  it('falls back to the raw text when JSON has no error field', async () => {
    const body = JSON.stringify({ ok: false });
    const res = mockResponse(body);
    await expect(parseErrorMessage(res)).resolves.toBe(body);
  });
});
