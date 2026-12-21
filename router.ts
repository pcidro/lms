import type { CustomRequest } from "./customRequest.ts";
import type { CustomResponse } from "./customResponse.ts";

export type Handler = (
  req: CustomRequest,
  res: CustomResponse,
) => void | Promise<void>;

export type HttpMethod = "GET" | "POST";

export type Routes = Record<HttpMethod, Record<string, Handler>>;

export class Router {
  routes: Routes = {
    GET: {},
    POST: {},
  };

  get(route: string, handler: Handler): void {
    this.routes.GET[route] = handler;
  }

  post(route: string, handler: Handler): void {
    this.routes.POST[route] = handler;
  }

  find(method: string | undefined, route: string): Handler | null {
    if (!method || !(method in this.routes)) {
      return null;
    }
    return this.routes[method as HttpMethod][route] ?? null;
  }
}
