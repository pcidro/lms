import type { IncomingMessage } from "node:http";

export interface CustomRequest extends IncomingMessage {
  pathname: string;
  query: URLSearchParams;
  body: unknown;
}

export async function customRequest(
  req: IncomingMessage,
): Promise<CustomRequest> {
  const request = req as CustomRequest;

  // URL Parsing
  const url = new URL(request.url || "/", "http://localhost");
  request.pathname = url.pathname;
  request.query = url.searchParams;

  // Body Parsing
  const chunks: Buffer[] = [];
  for await (const chunk of request) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const body = Buffer.concat(chunks).toString("utf-8");
  if (request.headers["content-type"] === "application/json") {
    request.body = body ? (JSON.parse(body) as unknown) : {};
  } else {
    request.body = body;
  }
  return request;
}
