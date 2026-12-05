import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "@/generated/prisma/client";

function normalizarDatabaseUrl(raw: string): string {
  const limpia = raw.trim().replace(/^['"]|['"]$/g, "");

  // Si la contraseña contiene "@" sin codificar, la URL tiene más de un "@"
  // y el parser de pg interpreta mal el host. Reemplazamos "@" de la contraseña por "%40".
  const coincidencia = limpia.match(/^(postgres(?:ql)?:\/\/[^:]+:)(.+)(@[^@]+)$/);
  const urlCodificada = coincidencia
    ? `${coincidencia[1]}${coincidencia[2].replace(/@/g, "%40")}${coincidencia[3]}`
    : limpia;

  try {
    const parsed = new URL(urlCodificada);
    parsed.searchParams.delete("sslmode");
    return parsed.toString();
  } catch {
    return urlCodificada;
  }
}

function crearPool(): Pool {
  const rawUrl = process.env.DATABASE_URL;

  if (!rawUrl) {
    return new Pool();
  }

  const connectionString = normalizarDatabaseUrl(rawUrl);

  const esLocal =
    connectionString.includes("localhost") ||
    connectionString.includes("127.0.0.1");

  return new Pool({
    connectionString,
    max: 5,
    ...(esLocal ? {} : { ssl: { rejectUnauthorized: false } }),
  });
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter: new PrismaPg(crearPool()),
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
