import { NextResponse, type NextRequest } from "next/server";
import { publicSupabase } from "@/lib/supabase-public";
import { buildApplePass, passTypeId } from "@/lib/apple-pass";
import type { PassBundle } from "@/lib/loyalty";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Apple Wallet web service (webServiceURL = <app>/api/wallet/apple):
//   POST   v1/devices/{device}/registrations/{passType}/{serial}  register
//   DELETE v1/devices/{device}/registrations/{passType}/{serial}  unregister
//   GET    v1/devices/{device}/registrations/{passType}?passesUpdatedSince=tag
//   GET    v1/passes/{passType}/{serial}                          latest pass
//   POST   v1/log                                                 device logs

type Ctx = { params: Promise<{ path: string[] }> };

function authToken(req: NextRequest): string {
  const h = req.headers.get("authorization") ?? "";
  return h.startsWith("ApplePass ") ? h.slice(10).trim() : "";
}

const UUID = /^[0-9a-f-]{36}$/i;

export async function POST(req: NextRequest, ctx: Ctx) {
  const { path } = await ctx.params;
  if (path[0] === "log") {
    const body = await req.json().catch(() => null);
    console.warn("[wallet log]", JSON.stringify(body?.logs ?? body));
    return new NextResponse(null, { status: 200 });
  }
  const [devices, device, registrations, passType, serial] = path;
  if (devices !== "devices" || registrations !== "registrations" || !UUID.test(serial ?? "")) {
    return new NextResponse(null, { status: 404 });
  }
  if (passType !== passTypeId()) return new NextResponse(null, { status: 404 });
  const body = await req.json().catch(() => ({}));
  const { data: status } = await publicSupabase().rpc("lb_register_device", {
    p_device: device,
    p_pass_type: passType,
    p_pass_id: serial,
    p_token: authToken(req),
    p_push: String(body?.pushToken ?? ""),
  });
  return new NextResponse(null, { status: Number(status) || 500 });
}

export async function DELETE(req: NextRequest, ctx: Ctx) {
  const { path } = await ctx.params;
  const [devices, device, registrations, , serial] = path;
  if (devices !== "devices" || registrations !== "registrations" || !UUID.test(serial ?? "")) {
    return new NextResponse(null, { status: 404 });
  }
  const { data: status } = await publicSupabase().rpc("lb_unregister_device", {
    p_device: device,
    p_pass_id: serial,
    p_token: authToken(req),
  });
  return new NextResponse(null, { status: Number(status) || 500 });
}

export async function GET(req: NextRequest, ctx: Ctx) {
  const { path } = await ctx.params;
  const supabase = publicSupabase();

  // Serial numbers of this device's passes that changed since the tag.
  if (path[0] === "devices" && path[2] === "registrations" && path.length === 4) {
    const { data } = await supabase.rpc("lb_updated_passes", {
      p_device: path[1],
      p_pass_type: path[3],
      p_since: req.nextUrl.searchParams.get("passesUpdatedSince") ?? "",
    });
    const result = data as { serialNumbers: string[]; lastUpdated: string } | null;
    if (!result || result.serialNumbers.length === 0) return new NextResponse(null, { status: 204 });
    return NextResponse.json(result);
  }

  // The latest version of one pass.
  if (path[0] === "passes" && path.length === 3 && UUID.test(path[2])) {
    const { data: bundle } = await supabase.rpc("lb_pass_bundle", {
      p_pass_id: path[2],
      p_token: authToken(req),
    });
    if (!bundle) return new NextResponse(null, { status: 401 });
    const b = bundle as PassBundle;
    const lastModified = new Date(b.updated_at);
    const since = req.headers.get("if-modified-since");
    if (since && Math.floor(lastModified.getTime() / 1000) <= Math.floor(Date.parse(since) / 1000)) {
      return new NextResponse(null, { status: 304 });
    }
    return new NextResponse(new Uint8Array(buildApplePass(b)), {
      headers: {
        "Content-Type": "application/vnd.apple.pkpass",
        "Last-Modified": lastModified.toUTCString(),
        "Cache-Control": "no-store",
      },
    });
  }
  return new NextResponse(null, { status: 404 });
}
