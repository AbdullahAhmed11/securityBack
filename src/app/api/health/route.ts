import { jsonResponse, optionsResponse } from "@/lib/api";

export async function GET() {
  return jsonResponse({ status: "ok", message: "API is running" });
}

export async function OPTIONS() {
  return optionsResponse();
}
