type ManagedAppLike = {
  baseUrl: string;
  tokenEnvName: string;
};

/** Log in with the app's dev token and call one of its dev APIs. */
export async function appRequest(
  app: ManagedAppLike,
  path: string,
  init?: RequestInit
): Promise<unknown> {
  const token = process.env[app.tokenEnvName];
  if (!token) throw new Error(`Missing environment variable ${app.tokenEnvName}`);

  const login = await fetch(`${app.baseUrl.replace(/\/$/, "")}/api/dev/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token }),
    cache: "no-store",
  });
  if (!login.ok) throw new Error(`Dev login failed (${login.status})`);

  const cookie = (login.headers.get("set-cookie") || "").split(";")[0];
  const response = await fetch(`${app.baseUrl.replace(/\/$/, "")}${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...(cookie ? { Cookie: cookie } : {}),
      ...(init?.headers ?? {}),
    },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error((body as { error?: string }).error ?? `HTTP ${response.status}`);
  }
  return body;
}
