import { requireAdmin } from "@/lib/auth";
import { jsonResponse, optionsResponse } from "@/lib/api";
import { createUser, toPublicUser } from "@/lib/usersRepo";

/** Admin-only: create users */
export async function POST(req: Request) {
  const { error } = await requireAdmin(req);
  if (error) return error;

  try {
    const { name, email, password, role } = await req.json();

    if (!name || !email || !password) {
      return jsonResponse(
        { message: "الاسم والبريد وكلمة المرور مطلوبة" },
        400
      );
    }

    const user = await createUser({
      name,
      email,
      password,
      role: role === "admin" ? "admin" : "sub_admin",
    });

    return jsonResponse(toPublicUser(user), 201);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل إنشاء المستخدم";
    const status = message === "User already exists" ? 400 : 500;
    return jsonResponse({ message }, status);
  }
}

export async function OPTIONS() {
  return optionsResponse();
}
