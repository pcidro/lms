import type { ServerResponse } from "node:http";

export interface CustomResponse extends ServerResponse {
  status(statusCode: number): CustomResponse;
  json(value: unknown): void;
}

export function customResponse(res: ServerResponse): CustomResponse {
  const response = res as CustomResponse;

  response.status = (statusCode: number): CustomResponse => {
    response.statusCode = statusCode;
    return response;
  };

  response.json = (value: unknown): void => {
    try {
      const body = JSON.stringify(value);
      response.setHeader("Content-Type", "application/json");
      response.end(body);
    } catch {
      response.status(500).end("error");
    }
  };

  return response;
}
