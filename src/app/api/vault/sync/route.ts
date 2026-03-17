import { NextResponse } from "next/server";
import { syncToVault, isVaultAvailable, getVaultPath } from "@/services/vault/sync";

export async function GET() {
  const available = isVaultAvailable();
  const path = getVaultPath();
  return NextResponse.json({ available, path });
}

export async function POST() {
  try {
    if (!isVaultAvailable()) {
      return NextResponse.json(
        { error: "Obsidian vault not configured. Set OBSIDIAN_VAULT_PATH in your .env file." },
        { status: 400 },
      );
    }

    const result = syncToVault();

    if (result.errors.length > 0) {
      return NextResponse.json({ ...result, status: "partial" });
    }

    return NextResponse.json({ ...result, status: "success" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
