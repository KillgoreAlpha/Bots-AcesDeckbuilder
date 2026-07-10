// Admin API routes always fail with `{ error: string }` JSON. Parses that into
// a readable message, falling back to the raw response text if it isn't JSON.
export async function parseErrorMessage(res: Response): Promise<string> {
  const text = await res.text();
  try {
    const data = JSON.parse(text);
    return typeof data?.error === 'string' ? data.error : text;
  } catch {
    return text;
  }
}
