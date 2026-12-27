// Статичні файли Cloudflare ігнорують заголовок Range і віддають файл цілком.
// Без часткових відповідей Safari не грає відео, а портрет на головній
// не перемотується скролом. Тут відео ріжеться на потрібні шматки.

export default {
  async fetch(request, env) {
    const range = request.headers.get('Range');
    const headers = new Headers(request.headers);
    headers.delete('Range');
    const asset = await env.ASSETS.fetch(new Request(request, { headers }));
    if (asset.status !== 200) return asset;

    const out = new Headers(asset.headers);
    out.set('Accept-Ranges', 'bytes');
    // Відео майже не змінюються: добу беремо з кешу, потім оновлюємо у фоні.
    out.set('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
    const full = () => new Response(asset.body, { status: 200, headers: out });

    const ifRange = request.headers.get('If-Range');
    const match = /^bytes=(\d*)-(\d*)$/.exec(range ?? '');
    if (request.method !== 'GET' || !match || (!match[1] && !match[2])) return full();
    if (ifRange && ifRange !== asset.headers.get('ETag')) return full();

    let body = asset.body;
    let size = Number(asset.headers.get('Content-Length'));
    if (!size) {
      const buffer = await asset.arrayBuffer();
      size = buffer.byteLength;
      body = new Response(buffer).body;
    }

    const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
    const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
    if (start > end) {
      await body.cancel();
      return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
    }

    out.set('Content-Range', `bytes ${start}-${end}/${size}`);
    out.set('Content-Length', String(end - start + 1));
    return new Response(slice(body, start, end + 1), { status: 206, headers: out });
  },
};

// Віддає байти [from, to) з потоку, не тримаючи весь файл у пам'яті.
function slice(stream, from, to) {
  const reader = stream.getReader();
  let offset = 0;
  const { readable, writable } = new FixedLengthStream(to - from);
  const writer = writable.getWriter();
  (async () => {
    try {
      while (offset < to) {
        const { done, value } = await reader.read();
        if (done) break;
        const a = Math.max(0, from - offset);
        const b = Math.min(value.byteLength, to - offset);
        if (a < b) await writer.write(value.subarray(a, b));
        offset += value.byteLength;
      }
      await writer.close();
    } catch (error) {
      await writer.abort(error).catch(() => {});
    } finally {
      await reader.cancel().catch(() => {});
    }
  })();
  return readable;
}
