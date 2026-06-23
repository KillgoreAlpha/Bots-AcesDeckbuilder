export function parseRequestBody(body: unknown): any {
  return typeof body === 'string' ? JSON.parse(body) : body;
}
