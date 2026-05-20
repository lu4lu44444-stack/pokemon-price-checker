/**
 * Frontend bridge zum Research-Agent (POST /api/research).
 * Echte Auswertung passiert im Backend; dieses Modul sendet nur die Anfrage.
 */

import { postResearch } from "../api/researchApi.js";

/**
 * @param {{ sessionId?: string; query: string }} params
 */
export async function runResearchAgent(params) {
  return postResearch({
    query: params.query,
    sessionId: params.sessionId,
  });
}
