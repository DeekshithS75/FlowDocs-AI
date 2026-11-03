import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { encryptToken } from "@/lib/token-encryption";

export async function GET(request) {
  const url = new URL(request.url);

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const error = url.searchParams.get("error");

  const savedState = request.cookies.get("gmail_oauth_state")?.value;

  const clearCookie = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/integrations/gmail",
    maxAge: 0,
  };

  if (error) {
    const response = NextResponse.redirect(
      new URL("/dashboard/settings?gmail=denied", request.url),
    );
    response.cookies.set("gmail_oauth_state", "", clearCookie);
    return response;
  }

  if (!code || !state || !savedState || state !== savedState) {
    const response = NextResponse.json(
      { error: "Invalid OAuth state or missing authorization code" },
      { status: 400 },
    );
    response.cookies.set("gmail_oauth_state", "", clearCookie);
    return response;
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI;
  const organizationId = process.env.FLOWDOCS_DEV_ORGANIZATION_ID;

  if (!clientId || !clientSecret || !redirectUri || !organizationId) {
    return NextResponse.json(
      { error: "Gmail OAuth configuration is incomplete" },
      { status: 500 },
    );
  }

  try {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
      cache: "no-store",
    });

    const tokens = await tokenResponse.json();

    if (!tokenResponse.ok || !tokens.access_token) {
      throw new Error("Google token exchange failed");
    }

    if (!tokens.refresh_token) {
      throw new Error(
        "Google did not return a refresh token. Reconnect with consent.",
      );
    }

    const profileResponse = await fetch(
      "https://gmail.googleapis.com/gmail/v1/users/me/profile",
      {
        headers: {
          Authorization: `Bearer ${tokens.access_token}`,
        },
        cache: "no-store",
      },
    );

    const profile = await profileResponse.json();

    if (!profileResponse.ok || !profile.emailAddress) {
      throw new Error("Unable to retrieve Gmail account email");
    }

    const expiresAt = new Date(Date.now() + tokens.expires_in * 1000);

    await prisma.gmailConnection.upsert({
      where: {
        organizationId,
      },
      update: {
        email: profile.emailAddress,
        accessToken: encryptToken(tokens.access_token),
        refreshToken: encryptToken(tokens.refresh_token),
        expiresAt,
      },
      create: {
        organizationId,
        email: profile.emailAddress,
        accessToken: encryptToken(tokens.access_token),
        refreshToken: encryptToken(tokens.refresh_token),
        expiresAt,
      },
    });

    const response = NextResponse.redirect(
      new URL("/dashboard/settings?gmail=connected", request.url),
    );

    response.cookies.set("gmail_oauth_state", "", clearCookie);

    return response;
  } catch {
    const response = NextResponse.redirect(
      new URL("/dashboard/settings?gmail=error", request.url),
    );

    response.cookies.set("gmail_oauth_state", "", clearCookie);

    return response;
  }
}
