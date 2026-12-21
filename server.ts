import { createServer } from "node:http";
import { Router } from "./router.ts";
import { customRequest } from "./customRequest.ts";
import { customResponse } from "./customResponse.ts";

import {
  criarAula,
  criarCurso,
  pegarAulas,
  pegarAulasPorCurso,
  pegarCurso,
  PegarCursos,
  pegarAula,
} from "./database.ts";
import type { CriarAulaInput, CriarCursoInput } from "./database.ts";

const router = new Router();

router.post("/cursos", (req, res) => {
  const { slug, nome, descricao } = req.body as CriarCursoInput;
  const createCourse = criarCurso({ slug, nome, descricao });
  if (createCourse) {
    res.status(201).json({
      mensagem: "Curso criado",
      nome: nome,
    });
  } else {
    res.status(400).json("erro ao criar curso");
  }
});

router.post("/aulas", (req, res) => {
  const { cursoSlug, nome, slug } = req.body as CriarAulaInput;
  const createClass = criarAula({ cursoSlug, nome, slug });
  if (createClass) {
    res.status(201).json({
      mensagem: "Aula criada",
      nome: nome,
    });
  } else {
    res.status(400).json("erro ao criar aula");
  }
});

router.get("/cursos", (req, res) => {
  const getCoursers = PegarCursos();

  if (getCoursers) {
    res.status(200).json(getCoursers);
  } else {
    res.status(400).json("erro ao pegar cursos");
  }
});

router.get("/aulas", (req, res) => {
  const getClasses = pegarAulas();

  if (getClasses) {
    res.status(200).json(getClasses);
  } else {
    res.status(400).json("erro ao pegar aulas");
  }
});

router.get("/aulas", (req, res) => {
  const curso = req.query.get("curso");
  if (!curso) {
    res.status(400).json("erro ao pegar aula");
    return;
  }
  const getClass = pegarAulasPorCurso(curso);

  if (getClass) {
    res.status(200).json(getClass);
  } else {
    res.status(400).json("erro ao pegar aula");
  }
});

router.get("/aula", (req, res) => {
  const curso = req.query.get("curso");
  const slug = req.query.get("slug");
  if (!curso || !slug) {
    res.status(400).json("erro ao pegar aula");
    return;
  }
  const getClass = pegarAula(curso, slug);

  if (getClass) {
    res.status(200).json(getClass);
  } else {
    res.status(400).json("erro ao pegar aula");
  }
});

router.get("/curso", (req, res) => {
  const slug = req.query.get("slug");
  if (!slug) {
    res.status(400).json("erro ao pegar curso");
    return;
  }
  const getCourse = pegarCurso(slug);

  if (getCourse) {
    res.status(200).json(getCourse);
  } else {
    res.status(400).json("erro ao pegar curso");
  }
});

const server = createServer(async (request, response) => {
  const req = await customRequest(request);
  const res = customResponse(response);
  const handler = router.find(req.method, req.pathname);

  if (handler) {
    await handler(req, res);
  } else {
    res.status(404).end("Não encontrada");
  }
});

server.listen(3000, () => {
  console.log("Server: http://localhost:3000");
});
