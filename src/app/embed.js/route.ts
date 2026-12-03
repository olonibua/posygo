import { embedScript } from "@/features/embed/embed-script";
import { SITE_URL } from "@/lib/site";

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(/\/$/, "");

export function GET() {
  return new Response(embedScript(API_URL, SITE_URL), {
    headers: { "Content-Type": "text/javascript; charset=utf-8", "Cache-Control": "public, max-age=3600", "X-Content-Type-Options": "nosniff", "Access-Control-Allow-Origin": "*" },
  });
}
