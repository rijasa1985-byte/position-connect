import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const COOKIE = "pc_sesion";

export async function proxy(req: NextRequest) {
  const token = req.cookies.get(COOKIE)?.value;
  let valida = false;
  if (token) {
    try {
      await jwtVerify(token, new TextEncoder().encode(process.env.SESSION_SECRET), { algorithms: ["HS256"] });
      valida = true;
    } catch {}
  }
  const esLogin = req.nextUrl.pathname === "/login";
  if (!valida && !esLogin) return NextResponse.redirect(new URL("/login", req.nextUrl));
  if (valida && esLogin) return NextResponse.redirect(new URL("/", req.nextUrl));
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api/salud|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|ico|webp)$).*)"],
};
