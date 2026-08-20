import { NextRequest } from "next/server";
import jwt from "jsonwebtoken";
import {
  ensureSeedUsers,
  findUserById,
  toPublicUser,
  type PublicUser,
  type UserRole,
} from "@/lib/usersRepo";
import { jsonResponse } from "@/lib/api";

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_change_in_production";

export function generateToken(user: { id: string; role: UserRole }) {
  return jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, {
    expiresIn: (process.env.JWT_EXPIRES_IN ||
      "7d") as jwt.SignOptions["expiresIn"],
  });
}

export async function getAuthUser(
  req: NextRequest | Request
): Promise<PublicUser | null> {
  await ensureSeedUsers();

  const authHeader =
    req.headers.get("authorization") || req.headers.get("Authorization");
  let token: string | undefined;

  if (authHeader?.startsWith("Bearer ")) {
    token = authHeader.split(" ")[1];
  } else if ("cookies" in req && typeof req.cookies?.get === "function") {
    token = req.cookies.get("token")?.value;
  }

  if (!token) return null;

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as {
      id: string;
      role?: UserRole;
    };
    const user = await findUserById(decoded.id);
    return user ? toPublicUser(user) : null;
  } catch {
    return null;
  }
}

export async function requireAuth(req: NextRequest | Request) {
  const user = await getAuthUser(req);
  if (!user) {
    return {
      user: null as PublicUser | null,
      error: jsonResponse({ message: "يجب تسجيل الدخول" }, 401),
    };
  }
  return { user, error: null };
}

export async function requireAdmin(req: NextRequest | Request) {
  const { user, error } = await requireAuth(req);
  if (error || !user) return { user: null, error: error! };

  if (user.role !== "admin") {
    return {
      user,
      error: jsonResponse(
        { message: "غير مصرح — صلاحية المشاهدة فقط" },
        403
      ),
    };
  }

  return { user, error: null };
}
