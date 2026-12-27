// A stand-in for Longlight's cloud saves service, for the cloud tests: only its rules on which
// copy a send may replace. The real one is Jxstrr0/Kelbo.Website .github/worker/saves.js.

export type Service = (method: string, body?: string) => Promise<Response>;

export function savesService(): Service {
  let up: { savedAt: number; receivedAt: number; code: string } | null = null;
  const reply = (o: object, status = 200) => new Response(JSON.stringify(o), { status });
  return async (method, body) => {
    if (method === 'GET') return up ? reply(up) : reply({ error: 'none' }, 404);
    const d = JSON.parse(body!);
    if (up?.code === d.code) return reply({ ok: true, receivedAt: up!.receivedAt });
    const at = up?.receivedAt ?? 0;
    if (d.over !== undefined && d.over !== at)
      return reply({ error: 'another copy is there', receivedAt: at }, 409);
    up = { savedAt: d.savedAt, receivedAt: Date.now(), code: d.code };
    return reply({ ok: true, receivedAt: up.receivedAt });
  };
}
