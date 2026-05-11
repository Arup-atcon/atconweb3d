import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const s = process.env.AZURE_STORAGE_CONNECTION_STRING ?? "";
  const looksLikeKvRef = s.startsWith("@Microsoft.KeyVault");
  const looksLikeConnString = s.includes("AccountName=") && s.includes("AccountKey=");
  const looksLikeUrl = /^https?:\/\//.test(s);
  return NextResponse.json({
    ok: true,
    azureStorageConnStringDiag: {
      length: s.length,
      first15: s.slice(0, 15),
      last15: s.slice(-15),
      looksLikeKvRef,
      looksLikeConnString,
      looksLikeUrl,
      containerEnv: process.env.AZURE_STORAGE_CONTAINER ?? null,
    },
  });
}
