const DEFAULT_API = "http://localhost:4000";

export async function postResearch(body) {
  if (import.meta.env.VITE_MOCK_RESEARCH === "true") {
    await new Promise((r) => setTimeout(r, 400));
    return getMockResponse(body.query);
  }

  const base = (import.meta.env.VITE_RESEARCH_API_URL || DEFAULT_API).replace(/\/$/, "");
  const url = base + "/api/research";

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      query: body.query.trim(),
      ...(body.sessionId ? { sessionId: body.sessionId } : {}),
    }),
  });

  if (!res.ok) {
    const err = new Error("Research API " + res.status);
    err.status = res.status;
    try {
      err.detail = await res.json();
    } catch {
      err.detail = await res.text();
    }
    throw err;
  }

  return res.json();
}

function getMockResponse(query) {
  return {
    query: query || "s12a 183 Mew",
    card: { name: "", set: "", number: "" },
    results: [
      {
        source: "PSA Pop",
        type: "population",
        condition: "PSA 10 / PSA 9 / total",
        value: null,
        currency: "",
        confidence: "not connected",
        url: "https://example.com",
        note: "Mock only — set VITE_MOCK_RESEARCH=false to use the real server.",
      },
    ],
    summary: "Mock: no backend call.",
    recommendation: "Need source data",
  };
}
