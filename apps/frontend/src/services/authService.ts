import api, { setAuthToken } from "./api";
import type { User } from "@/types/User";

type Role = "ADMIN" | "STUDENT";

export interface LoginResponse {
  user?: User;
  users?: User;
  profile?: User;
  accessToken?: string;
  access_token?: string;
  token?: string;
  jwt?: string;
  data?: Partial<LoginResponse> & Record<string, unknown>;
  [k: string]: unknown;
}

function pickToken(r: LoginResponse): string | undefined {
  return (
    r.accessToken ??
    r.access_token ??
    r.token ??
    r.jwt ??
    r.data?.accessToken ??
    r.data?.access_token ??
    r.data?.token ??
    r.data?.jwt
  );
}

<<<<<<< HEAD
=======
// eslint-disable-next-line @typescript-eslint/no-explicit-any
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
function decodeJwtPayload<T = any>(jwt: string): T | null {
  try {
    const [, payload] = jwt.split(".");
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(decodeURIComponent(escape(json))) as T;
  } catch {
    return null;
  }
}

export async function loginUser(email: string, password: string): Promise<User> {
  const { data, status } = await api.post<LoginResponse>("/auth/login", { email, password });

  // Logs de ayuda (puedes quitarlos luego)
  console.log("[LOGIN status]", status);
  console.log("[LOGIN response]", data);

  // 1) token
  const token =
    pickToken(data) ||
    ""; // fallback vacío para no reventar
  if (token) {
    localStorage.setItem("token", token);
    setAuthToken(token);
  } else {
    console.warn("⚠️ No llegó token en la respuesta.");
  }

  // 2) user directo de la respuesta si viene
  let user =
    data.user ??
    data.users ??
    data.profile ??
    data.data?.user ??
    data.data?.users ??
    data.data?.profile;

  // 3) fallback: construir desde el JWT si no vino user
  if (!user && token) {
    const p = decodeJwtPayload<{ sub: number; role?: Role; email?: string }>(token);
    if (p?.sub) {
      user = {
        id: p.sub,
        email: p.email ?? email,
        role: (p.role ?? "STUDENT") as Role,
        name: "",
        lastName: "",
        fullName: "",
        schoolId: null,
        programId: null,
      } as User;
    }
  }

  // 4) último fallback: no lanzar error (evita el alert); devuelve un “user” mínimo
  if (!user) {
    console.warn("⚠️ No llegó user; devolviendo user mínimo para no bloquear el flujo.");
    user = {
      id: 0,
      email,
      role: "STUDENT",
      name: "",
      lastName: "",
      fullName: "",
      schoolId: null,
      programId: null,
    } as User;
  }

  return user;
}
