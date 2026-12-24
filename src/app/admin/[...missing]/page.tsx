import { connection } from "next/server";
import { notFound } from "next/navigation";
/** Rendered per visit, because pages under this path carry a one-time script code (see proxy.ts). */
export default async function Missing() { await connection(); notFound(); }
