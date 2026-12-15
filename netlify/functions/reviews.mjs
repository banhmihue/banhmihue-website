// Netlify Function: GET /api/reviews
// Returns live Google rating + reviews for Banh Mi Hue from Places API (New).
// Env vars: GOOGLE_PLACES_API_KEY, GOOGLE_PLACE_ID. The key is never sent to the browser.

const CDN_CACHE = "public, s-maxage=86400, stale-while-revalidate=604800";
const SHORT_CACHE = "public, s-maxage=300";

function json(body, status, cdnCache) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
      "Netlify-CDN-Cache-Control": cdnCache,
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function str(v, max) {
  if (typeof v !== "string") return "";
  const s = v.replace(/\s+/g, " ").trim();
  return max && s.length > max ? s.slice(0, max) : s;
}

function httpsUrl(v) {
  if (typeof v !== "string") return "";
  try {
    const u = new URL(v);
    return u.protocol === "https:" ? u.toString() : "";
  } catch {
    return "";
  }
}

export default async () => {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  const placeId = process.env.GOOGLE_PLACE_ID;
  if (!key || !placeId) {
    return json({ ok: false, reason: "not_configured" }, 200, SHORT_CACHE);
  }

  let data;
  try {
    const url = "https://places.googleapis.com/v1/places/" + encodeURIComponent(placeId);
    const res = await fetch(url, {
      headers: {
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask": "rating,userRatingCount,reviews,googleMapsUri",
      },
    });
    if (!res.ok) {
      return json({ ok: false, reason: "upstream_error", status: res.status }, 200, SHORT_CACHE);
    }
    data = await res.json();
  } catch {
    return json({ ok: false, reason: "upstream_unreachable" }, 200, SHORT_CACHE);
  }

  const reviews = Array.isArray(data.reviews) ? data.reviews : [];
  const clean = reviews
    .map((r) => {
      const a = r.authorAttribution || {};
      const text = (r.text && r.text.text) || (r.originalText && r.originalText.text) || "";
      return {
        author: str(a.displayName, 120) || "Google user",
        authorUri: httpsUrl(a.uri),
        photoUri: httpsUrl(a.photoUri),
        rating: typeof r.rating === "number" ? Math.max(0, Math.min(5, r.rating)) : null,
        relativeTime: str(r.relativePublishTimeDescription, 60),
        publishTime: str(r.publishTime, 40),
        text: typeof text === "string" ? text.trim().slice(0, 4000) : "",
        googleMapsUri: httpsUrl(r.googleMapsUri),
      };
    })
    .filter((r) => r.rating !== null);

  return json(
    {
      ok: true,
      placeId: str(placeId, 200),
      rating: typeof data.rating === "number" ? data.rating : null,
      userRatingCount: typeof data.userRatingCount === "number" ? data.userRatingCount : null,
      googleMapsUri: httpsUrl(data.googleMapsUri),
      reviews: clean,
    },
    200,
    CDN_CACHE
  );
};

export const config = { path: "/api/reviews" };
