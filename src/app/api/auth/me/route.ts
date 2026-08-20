import { NextRequest } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { jsonResponse, optionsResponse } from "@/lib/api";
import { ensureSeedUsers } from "@/lib/usersRepo";

export async function GET(req: NextRequest) {
  await ensureSeedUsers();
  const user = await getAuthUser(req);

  if (!user) {
    return jsonResponse({ message: "يجب تسجيل الدخول" }, 401);
  }

  return jsonResponse(user);
}

export async function OPTIONS() {
  return optionsResponse();
}
