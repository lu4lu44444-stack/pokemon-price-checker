/**
 * @typedef {'found' | 'uncertain'} ResearchFieldStatus
 *
 * @typedef {Object} ResearchApiRequest
 * @property {string} query
 * @property {string} [sessionId]
 *
 * @typedef {Object} ValueFieldResult
 * @property {ResearchFieldStatus} status
 * @property {string} [value]
 * @property {string} [hint]
 *
 * @typedef {Object} ResearchApiResponse
 * @property {string} query
 * @property {'low' | 'medium' | 'high'} confidence
 * @property {ValueFieldResult} [cardmarketNM]
 * @property {ValueFieldResult} [snkrdunkA]
 * @property {ValueFieldResult} [snkrdunkB]
 * @property {ValueFieldResult} [psaPop]
 * @property {{ label: string; url: string }[]} [sourceLinks]
 */

export const RESEARCH_FIELD_STATUS = {
  FOUND: "found",
  UNCERTAIN: "uncertain",
};
