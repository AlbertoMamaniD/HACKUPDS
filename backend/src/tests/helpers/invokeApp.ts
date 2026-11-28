import { IncomingMessage, ServerResponse, type OutgoingHttpHeaders } from 'node:http';
import { Socket } from 'node:net';
import type { Express } from 'express';

export interface InvokeOptions {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;
  headers?: Record<string, string>;
  body?: unknown;
}

export interface InvokeResult {
  status: number;
  headers: OutgoingHttpHeaders;
  body: Record<string, unknown>;
}

/** Dispatches an HTTP request directly through an Express app without TCP sockets. */
export async function invokeApp(app: Express, options: InvokeOptions): Promise<InvokeResult> {
  const payload = options.body !== undefined ? Buffer.from(JSON.stringify(options.body), 'utf8') : Buffer.alloc(0);
  const req = new IncomingMessage(new Socket());
  req.method = options.method;
  req.url = options.path;
  req.headers = {
    host: 'localhost',
    ...(options.body !== undefined
      ? { 'content-type': 'application/json', 'content-length': String(payload.length) }
      : {}),
    ...Object.fromEntries(Object.entries(options.headers ?? {}).map(([k, v]) => [k.toLowerCase(), v]))
  };

  const res = new ServerResponse(req);
  const chunks: Buffer[] = [];
  const origWrite = res.write.bind(res);
  const origEnd = res.end.bind(res);

  return new Promise((resolve, reject) => {
    res.write = ((chunk: Buffer | string, ...rest: unknown[]) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
      return (origWrite as (...a: unknown[]) => boolean)(chunk, ...rest);
    }) as typeof res.write;

    res.end = ((chunk?: Buffer | string, ...rest: unknown[]) => {
      if (chunk && typeof chunk !== 'function') {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
      }
      const raw = Buffer.concat(chunks).toString('utf8');
      const jsonText = raw.includes('\r\n\r\n') ? raw.slice(raw.indexOf('\r\n\r\n') + 4) : raw;
      const parsed = jsonText ? (JSON.parse(jsonText) as Record<string, unknown>) : {};
      resolve({ status: res.statusCode, headers: res.getHeaders(), body: parsed });
      return (origEnd as (...a: unknown[]) => ServerResponse)(chunk, ...rest);
    }) as typeof res.end;

    app(req as never, res as never, (err: unknown) => {
      if (err) reject(err);
    });
    queueMicrotask(() => {
      if (payload.length > 0) req.push(payload);
      req.push(null);
    });
  });
}
