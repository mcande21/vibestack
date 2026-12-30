// Reads migration files as statements, and works out from them which tables there are and how each
// is locked. Pure. It is a small reader of its own, for the few statements the rules are about; the
// advisors are the second opinion, on the real database.
import { CannotKnow, lineAt } from "./check.js";

export interface Statement {
  path: string;
  line: number;
  /** One line of text: comments out, and the body of a function or a do block left empty. */
  text: string;
  /** The body that was left out of `text`, where there is one. */
  body: string;
  /** Whether a comment stands directly above the statement. */
  explained: boolean;
}

const PIECE =
  /--[^\n]*|\/\*[\s\S]*?\*\/|'(?:''|[^'])*'|"(?:""|[^"])*"|(\$(?:[A-Za-z_]\w*)?\$)[\s\S]*?\1|;/g;

export function statementsOf(path: string, sql: string): Statement[] {
  const out: Statement[] = [];
  let text = "";
  let body = "";
  let explained = false;
  let start: number | undefined;
  const add = (part: string, at: number) => {
    if (start === undefined && /\S/.test(part)) start = at + part.search(/\S/);
    text += part;
  };
  const end = () => {
    // A quote or a comment that never ends would hide everything after it.
    if (/["']|\/\*|\$\w*\$/.test(text.replace(/'(?:''|[^'])*'|"(?:""|[^"])*"/g, ""))) {
      throw new CannotKnow(
        `${path} has a quote or a comment that is never closed, so it cannot be read`,
      );
    }
    const flat = text.replace(/\s+/g, " ").trim();
    if (flat !== "") out.push({ path, line: lineAt(sql, start ?? 0), text: flat, body, explained });
    text = "";
    body = "";
    explained = false;
    start = undefined;
  };
  let from = 0;
  for (const m of sql.matchAll(PIECE)) {
    add(sql.slice(from, m.index), from);
    from = m.index + m[0].length;
    if (m[0] === ";") end();
    else if (m[0].startsWith("--") || m[0].startsWith("/*")) {
      if (start === undefined) explained = true;
      text += " ";
    } else if (m[1] !== undefined) {
      body += m[0].slice(m[1].length, -m[1].length);
      add("''", m.index);
    } else add(m[0], m.index);
  }
  add(sql.slice(from), from);
  end();
  return out;
}

const IDENT = '(?:"(?:""|[^"])+"|[A-Za-z_][\\w$]*)';
const NAME = `${IDENT}(?:\\s*\\.\\s*${IDENT})?`;
const NAMES = `${NAME}(?:\\s*,\\s*${NAME})*`;

/** A name as the database keeps it: with its schema, and in lower case unless it was quoted. */
export function nameOf(written: string): string {
  const parts = [...written.matchAll(new RegExp(IDENT, "g"))].map(([part]) =>
    part.startsWith('"') ? part.slice(1, -1).replaceAll('""', '"') : part.toLowerCase(),
  );
  return parts.length === 1 ? `public.${parts[0]}` : parts.join(".");
}

export interface Place {
  path: string;
  line: number;
}
export interface Table extends Place {
  name: string;
  rls: boolean;
  policies: Map<string, Policy>;
  granted: boolean;
  /** The signed-out role's grants were taken back. */
  closed: boolean;
}
export interface Policy extends Place {
  name: string;
  operation: string;
  text: string;
  explained: boolean;
}
export interface View extends Place {
  name: string;
  invoker: boolean;
}
export interface DefinerFunction extends Place {
  name: string;
  emptyPath: boolean;
}
export interface Schema {
  tables: Table[];
  views: View[];
  definers: DefinerFunction[];
  /** Tables or locks changed inside a do block, which cannot be read. */
  hidden: Place[];
}

const re = (source: string) => new RegExp(`^${source}`, "i");
const CREATE_TABLE = re(
  `create (?:global |local )?(temp(?:orary)? )?(?:unlogged )?table (?:if not exists )?(${NAME})`,
);
const DROP = re(`drop (table|view|function|schema) (?:if exists )?(${NAMES})`);
const ALTER_TABLE = re(`alter table (?:if exists )?(?:only )?(${NAME}) (.*)$`);
const CREATE_POLICY = re(`create policy (${IDENT}) on (${NAME})(.*)$`);
const DROP_POLICY = re(`drop policy (?:if exists )?(${IDENT}) on (${NAME})`);
const CREATE_VIEW = re(
  `create (?:or replace )?(?:temp(?:orary)? )?(?:recursive )?view (${NAME})(.*?) as\\b`,
);
const ALTER_VIEW = re(`alter view (?:if exists )?(${NAME}) set \\((.*)\\)`);
const FUNCTION = re(`(create (?:or replace )?|alter )function (${NAME})(.*)$`);
const GRANT = re(`(grant|revoke) (.+?) on (?:table )?(.+?) (?:to|from) (.+)$`);
const ALL_TABLES = re(`all tables in schema (${IDENT}(?:\\s*,\\s*${IDENT})*)$`);
const DEFAULTS = re(`alter default privileges (?:.*?)revoke .* on tables from (.+)$`);
const EMPTY_PATH = /set search_path (?:=|to) ''/i;
const INVOKER = /security_invoker(?:\s*=\s*(?:'?(true|on|1)'?))?(?=\s*[,)]|$)/i;

/** The database the migrations make, read in order. A later statement wins over an earlier one. */
export function schemaOf(statements: readonly Statement[]): Schema {
  const tables = new Map<string, Table>();
  const views = new Map<string, View>();
  const definers = new Map<string, DefinerFunction>();
  const hidden: Place[] = [];
  let closedByDefault = false;

  for (const { path, line, text, body, explained } of statements) {
    const place = { path, line };
    let m: RegExpExecArray | null;

    if (/^do\b/i.test(text)) {
      if (/\b(create|alter|drop)\s+(table|policy|view)\b|\bgrant\b/i.test(body)) hidden.push(place);
      continue;
    }
    m = CREATE_TABLE.exec(text);
    if (m !== null) {
      const name = nameOf(m[2] ?? "");
      if (m[1] !== undefined || tables.has(name)) continue;
      const closed = closedByDefault;
      tables.set(name, { ...place, name, rls: false, policies: new Map(), granted: false, closed });
      continue;
    }
    m = DROP.exec(text);
    if (m !== null) {
      const kind = m[1]?.toLowerCase();
      for (const [written] of (m[2] ?? "").matchAll(new RegExp(NAME, "g"))) {
        const name = nameOf(written);
        if (kind === "table") tables.delete(name);
        else if (kind === "view") views.delete(name);
        else if (kind === "function") definers.delete(name);
        else {
          const inside = `${name.slice("public.".length)}.`;
          for (const kept of [tables, views, definers]) {
            for (const key of kept.keys()) if (key.startsWith(inside)) kept.delete(key);
          }
        }
      }
      continue;
    }
    m = ALTER_TABLE.exec(text);
    if (m !== null) {
      const name = nameOf(m[1] ?? "");
      const action = m[2] ?? "";
      const table = tables.get(name);
      if (table === undefined) continue;
      if (/\benable row level security\b/i.test(action)) table.rls = true;
      if (/\bdisable row level security\b/i.test(action)) {
        table.rls = false;
        Object.assign(table, place);
      }
      const renamed = re(`rename to (${IDENT})`).exec(action)?.[1];
      const moved = re(`set schema (${IDENT})`).exec(action)?.[1];
      if (renamed === undefined && moved === undefined) continue;
      const [schema = "", own = ""] = name.split(".");
      const bare = (written: string) => nameOf(written).slice("public.".length);
      table.name =
        moved === undefined ? `${schema}.${bare(renamed ?? "")}` : `${bare(moved)}.${own}`;
      tables.delete(name);
      tables.set(table.name, table);
      continue;
    }
    m = CREATE_POLICY.exec(text);
    if (m !== null) {
      const name = nameOf(m[1] ?? "").slice("public.".length);
      const rest = m[3] ?? "";
      const operation = /\bfor (all|select|insert|update|delete)\b/i.exec(rest)?.[1] ?? "all";
      tables.get(nameOf(m[2] ?? ""))?.policies.set(name, {
        ...place,
        name,
        operation: operation.toLowerCase(),
        text: rest,
        explained,
      });
      continue;
    }
    m = DROP_POLICY.exec(text);
    if (m !== null) {
      const name = nameOf(m[1] ?? "").slice("public.".length);
      tables.get(nameOf(m[2] ?? ""))?.policies.delete(name);
      continue;
    }
    m = CREATE_VIEW.exec(text);
    if (m !== null) {
      const name = nameOf(m[1] ?? "");
      views.set(name, {
        ...place,
        name,
        invoker: INVOKER.exec(m[2] ?? "") !== null && !/=\s*'?(false|off|0)/i.test(m[2] ?? ""),
      });
      continue;
    }
    m = ALTER_VIEW.exec(text);
    if (m !== null) {
      const view = views.get(nameOf(m[1] ?? ""));
      if (view !== undefined && /security_invoker/i.test(m[2] ?? "")) {
        view.invoker = !/security_invoker\s*=\s*'?(false|off|0)/i.test(m[2] ?? "");
      }
      continue;
    }
    m = FUNCTION.exec(text);
    if (m !== null) {
      const name = nameOf(m[2] ?? "");
      const rest = m[3] ?? "";
      const known = definers.get(name);
      const definer = /\bsecurity definer\b/i.test(rest);
      if (/^alter/i.test(text)) {
        if (/\bsecurity invoker\b/i.test(rest)) definers.delete(name);
        else if (definer || known !== undefined) {
          const emptyPath = EMPTY_PATH.test(rest) || known?.emptyPath === true;
          definers.set(name, { ...(known ?? place), name, emptyPath });
        }
      } else if (definer) definers.set(name, { ...place, name, emptyPath: EMPTY_PATH.test(rest) });
      else definers.delete(name);
      continue;
    }
    m = DEFAULTS.exec(text);
    if (m !== null) {
      if (/\b(anon|public)\b/i.test(m[1] ?? "")) closedByDefault = true;
      continue;
    }
    m = GRANT.exec(text);
    if (m !== null) {
      const every = ALL_TABLES.exec(m[3] ?? "")?.[1];
      const schemas = (every ?? "").split(",").map((part) => nameOf(part).slice("public.".length));
      const named = new Set(
        every === undefined ? (m[3] ?? "").split(",").map((part) => nameOf(part.trim())) : [],
      );
      for (const table of tables.values()) {
        const [schema = ""] = table.name.split(".");
        if (!named.has(table.name) && !(every !== undefined && schemas.includes(schema))) continue;
        if (m[1]?.toLowerCase() === "grant") table.granted = true;
        else if (/^all\b/i.test(m[2] ?? "") && /\b(anon|public)\b/i.test(m[4] ?? "")) {
          table.closed = true;
        }
      }
    }
  }
  return {
    tables: [...tables.values()],
    views: [...views.values()],
    definers: [...definers.values()],
    hidden,
  };
}
