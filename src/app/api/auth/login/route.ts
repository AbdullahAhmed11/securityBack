import { generateToken } from "@/lib/auth";
import { jsonResponse, optionsResponse } from "@/lib/api";
import {
  ensureSeedUsers,
  findUserByEmail,
  matchPassword,
  toPublicUser,
} from "@/lib/usersRepo";

export async function POST(req: Request) {
  try {
    await ensureSeedUsers();

    const { email, password } = await req.json();

    if (!email || !password) {
      return jsonResponse(
        { message: "البريد الإلكتروني وكلمة المرور مطلوبان" },
        400
      );
    }

    const user = await findUserByEmail(email);
    if (!user || !(await matchPassword(user, password))) {
      return jsonResponse(
        { message: "بيانات الدخول غير صحيحة" },
        401
      );
    }

    const token = generateToken({ id: user.id, role: user.role });

    return jsonResponse({
      ...toPublicUser(user),
      token,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "فشل تسجيل الدخول";
    return jsonResponse({ message }, 500);
  }
}

export async function OPTIONS() {
  return optionsResponse();
}
