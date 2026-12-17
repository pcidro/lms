import { createServer } from "node:http";
import { Router } from "./router.mjs";
import { customRequest } from "./customRequest.mjs";
import { customResponse } from "./customResponse.mjs";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";

const router = new Router();

router.get("/produtos", async (req, res) => {
  try {
    const listaArquivos = await readdir("./produtos", { recursive: true });
    const arquivos = listaArquivos.filter((item) => item.endsWith(".json"));
    for (const arquivo of arquivosJson) {
      const conteudo = await readFile(`./produtos/${arquivo}`, "utf8");
      console.log(conteudo);
    }
  } catch (error) {}
});

router.get("/produto", async (req, res) => {
  const categoria = req.query.get("categoria");
  const slug = req.query.get("slug");
  try {
    const conteudo = await readFile(
      `./produtos/${categoria}/${slug}.json`,
      "utf8",
    );
    const produto = JSON.parse(conteudo);
    res.status(200).json(produto);
  } catch (error) {
    res.status(404).json("NAO ENCONTRADO");
  }
});

router.post("/produtos", async (req, res) => {
  const { categoria, slug } = req.body;
  try {
    await mkdir(`./produtos/${categoria}`, { recursive: true });
  } catch (error) {
    console.log(error);
  }

  try {
    await writeFile(
      `./produtos/${categoria}/${slug}.json`,
      JSON.stringify(req.body),
    );
    res.status(201).json(`${slug} criado`);
  } catch (error) {
    console.log(error);
  }
});

const server = createServer(async (request, response) => {
  const req = await customRequest(request);
  const res = customResponse(response);
  const handler = router.find(req.method, req.pathname);

  if (handler) {
    handler(req, res);
  } else {
    res.status(404).end("Não encontrada");
  }
});

server.listen(3000, () => {
  console.log("Server: http://localhost:3000");
});
