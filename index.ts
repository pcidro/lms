import { ProductsApi } from "./api/products/index.ts";
import { Core } from "./core/core.ts";

const core = new Core();

new ProductsApi(core).init();

core.router.get("/", (req, res) => {
  res.status(200).end("hello");
});

core.init();
