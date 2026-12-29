// WanderHouse Special Edition
// TikTok OAuth callback
// Stage 1: Safe callback endpoint

export default async function handler(request) {
  const url = new URL(request.url);

  const error = url.searchParams.get("error");
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");

  const headers = {
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": "no-store",
    "Referrer-Policy": "no-referrer"
  };

  if (error) {
    return new Response(
      "TikTok authorisation was cancelled or unsuccessful.",
      { status: 400, headers }
    );
  }

  // Never accept an authorisation code without
  // validating the original security state.
  if (!code || !state) {
    return new Response(
      "TikTok callback is available. No valid authorisation response received.",
      { status: 400, headers }
    );
  }

  // The OAuth start endpoint and secure state
  // validation must be implemented before
  // exchanging authorisation codes.
  return new Response(
    "TikTok authorisation received. Secure validation is not configured yet.",
    { status: 503, headers }
  );
}

export const config = {
  path: "/tiktok/callback"
};
