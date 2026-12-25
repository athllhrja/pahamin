import "server-only";

import { LANDING_CONTENT, type LandingContent } from "@/content/landing";

export async function fetchLandingContent(): Promise<LandingContent> {
  return LANDING_CONTENT;
}
