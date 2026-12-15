export function json(res, status, body) {
  res.statusCode = status;
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

export async function readJson(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    json(res, 405, { message: 'Use POST for this request.' });
    return;
  }
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] ?? '')) {
    json(res, 415, { message: 'Send a JSON request.' });
    return;
  }
  try {
    if (req.body !== undefined) {
      const bytes = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
      if (Buffer.byteLength(bytes) > 2048) {
        json(res, 413, { message: 'The request is too large.' });
        return;
      }
      return JSON.parse(bytes);
    }
    let size = 0;
    const chunks = [];
    for await (const chunk of req) {
      size += chunk.length;
      if (size > 2048) {
        json(res, 413, { message: 'The request is too large.' });
        return;
      }
      chunks.push(chunk);
    }
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    json(res, 400, { message: 'The request could not be read.' });
  }
}
