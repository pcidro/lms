import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
  type Server,
} from "node:http";

import { customResponse } from "./http/customResponse.ts";
import { Router } from "../router.ts";
import { customRequest } from "./http/customRequest.ts";
import { bodyJson } from "./middleware/bodyJason.ts";

import { Database } from "./database.ts";
import { RouteError } from "./utils/routeError.ts";

export class Core {
  router: Router;
  server: Server;
  db: Database;
  constructor() {
    this.router = new Router();
    this.router.use([bodyJson]);
    this.server = createServer(this.handler);
    this.db = new Database("./lms.sqlite");
  }
  handler = async (request: IncomingMessage, response: ServerResponse) => {
    try {
      const req = await customRequest(request);
      const res = customResponse(response);

      for (const middleware of this.router.middlewares) {
        await middleware(req, res);
      }

      const matched = this.router.find(req.method || "", req.pathname);
      if (!matched) {
        return res.status(404).end("nao encontrada");
      }
      const { route, params } = matched;
      req.params = params;

      for (const middleware of route.middlewares) {
        await middleware(req, res);
      }

      await route.handler(req, res);
    } catch (error) {
      if (error instanceof RouteError) {
        console.log(error);
        response.statusCode = error.status;
        response.setHeader("content-type", "application/problem+json");
        response.end(
          JSON.stringify({ status: response.statusCode, title: error.message }),
        );
      } else {
        console.log(error);
        response.statusCode = 500;
        response.setHeader("content-type", "application/problem+json");
        response.end(
          JSON.stringify({ status: response.statusCode, title: "error" }),
        );
      }
    }
  };
  init() {
    this.server.listen(3000, () => {
      console.log("Server: http://localhost:3000");
    });
  }
}
