export function jsonError(message: string, status = 400, details?: Record<string, unknown>) {
  return Response.json({ ok: false, error: message, details }, { status });
}

export async function readJson<T extends Record<string, unknown>>(request: Request): Promise<T> {
  try {
    return (await request.json()) as T;
  } catch {
    return {} as T;
  }
}

export function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}
