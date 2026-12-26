import { NextRequest } from "next/server";

import { handlers } from "@/lib/auth";

const sessionCookiePattern = /^(?:__Secure-)?authjs\.session-token(?:\.\d+)?=/;

function makeSessionCookiePersistent(cookie: string) {
  return cookie
    .split(";")
    .filter((part) => !/^\s*(?:Expires|Max-Age)=/i.test(part))
    .join(";");
}

export const { GET } = handlers;

export async function POST(request: NextRequest) {
  const formData = await request.clone().formData();
  const rememberMe = formData.get("rememberMe") === "true";
  const response = await handlers.POST(request);

  if (rememberMe) {
    return response;
  }

  const headers = new Headers(response.headers);
  headers.delete("set-cookie");

  for (const cookie of response.headers.getSetCookie()) {
    headers.append(
      "set-cookie",
      sessionCookiePattern.test(cookie) ? makeSessionCookiePersistent(cookie) : cookie,
    );
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
