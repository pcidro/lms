import { DatabaseSync } from "node:sqlite";
import type { StatementResultingChanges } from "node:sqlite";

export interface Curso {
  id: number;
  slug: string;
  nome: string;
  descricao: string;
}

export interface Aula {
  id: number;
  curso_id: number;
  slug: string;
  nome: string;
}

export interface CriarCursoInput {
  slug: string;
  nome: string;
  descricao: string;
}

export interface CriarAulaInput {
  cursoSlug: string;
  nome: string;
  slug: string;
}

const db = new DatabaseSync("./lms.sqlite");

db.exec(/*sql*/ `
  PRAGMA foreign_keys = 1;
  PRAGMA journal_mode = WAL;
  PRAGMA synchronous = NORMAL;

  PRAGMA cache_size = 2000;
  PRAGMA busy_timeout = 5000;
  PRAGMA temp_store = MEMORY;
`);

db.exec(/*sql*/ `
    CREATE TABLE IF NOT EXISTS "cursos" (
      "id" INTEGER PRIMARY KEY,
      "slug" TEXT NOT NULL COLLATE NOCASE UNIQUE,
      "nome" TEXT NOT NULL,
      "descricao" TEXT NOT NULL
    ) STRICT;`);

db.exec(/*sql*/ `
    CREATE TABLE IF NOT EXISTS "aulas" (
      "id" INTEGER PRIMARY KEY,
      "curso_id" INTEGER NOT NULL,
      "slug" TEXT NOT NULL COLLATE NOCASE,
      "nome" TEXT NOT NULL,
      FOREIGN KEY("curso_id") REFERENCES "cursos" ("id"),
      UNIQUE("curso_id", "slug")
    ) STRICT;`);

export function criarCurso({
  slug,
  nome,
  descricao,
}: CriarCursoInput): StatementResultingChanges | false {
  try {
    const result = db
      .prepare(
        `
      INSERT OR IGNORE INTO "cursos"("slug", "nome", "descricao")
      VALUES(?, ?, ?)
    `,
      )
      .run(slug, nome, descricao);

    return result;
  } catch (error) {
    console.log(error);
    return false;
  }
}

export function criarAula({
  cursoSlug,
  nome,
  slug,
}: CriarAulaInput): StatementResultingChanges | false {
  try {
    const result = db
      .prepare(
        `
      INSERT OR IGNORE INTO "aulas"("curso_id", "nome", "slug")
      VALUES
      ((SELECT "id" FROM "cursos" WHERE "slug" = ?),?,?)
    `,
      )
      .run(cursoSlug, nome, slug);

    return result;
  } catch (error) {
    console.log(error);
    return false;
  }
}

export function PegarCursos(): Curso[] | false {
  try {
    const result = db
      .prepare(
        `
      SELECT * FROM "cursos"
    `,
      )
      .all();

    return result as unknown as Curso[];
  } catch (error) {
    console.log(error);
    return false;
  }
}

export function pegarCurso(
  slug: string,
): Pick<Curso, "id"> | undefined | false {
  try {
    const result = db
      .prepare(
        `
      SELECT "id" from "cursos" where "slug" = ?
    `,
      )
      .get(slug);

    return result as Pick<Curso, "id"> | undefined;
  } catch (error) {
    console.log(error);
    return false;
  }
}

export function pegarAulas(cursoSlug: string) {
  try {
    return db
      .prepare(
        `
      SELECT * FROM "aulas" WHERE "curso_id" = (SELECT "id" FROM "cursos" WHERE "slug" = ?)
    `,
      )
      .all(cursoSlug);
  } catch (error) {
    console.log(error);
    return null;
  }
}

export function pegarAulasPorCurso(cursoSlug: string): Aula[] | false {
  try {
    const result = db
      .prepare(
        `
      SELECT * FROM "aulas" WHERE "curso_id" = (SELECT "id" FROM "cursos" WHERE "slug" = ?)
    `,
      )
      .all(cursoSlug);

    return result as unknown as Aula[];
  } catch (error) {
    console.log(error);
    return false;
  }
}

export function pegarAula(
  cursoSlug: string,
  aulaSlug: string,
): Aula | undefined | false {
  try {
    const result = db
      .prepare(
        `
      SELECT * FROM "aulas" WHERE "curso_id" = (SELECT "id" FROM "cursos" WHERE "slug" = ?) AND "slug" = ?
    `,
      )
      .get(cursoSlug, aulaSlug);

    return result as Aula | undefined;
  } catch (error) {
    console.log(error);
    return false;
  }
}
