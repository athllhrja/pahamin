import "server-only";

import { z } from "zod";
import { LANDING_CONTENT, type LandingContent } from "@/content/landing";

const navLinkSchema = z.object({
  label: z.string().min(1),
  href: z.string().min(1),
});

const ctaLinkSchema = z.object({
  label: z.string().min(1),
  href: z.string().min(1),
});

const landingContentSchema = z.object({
  nav: z.object({
    brand: z.string().min(1),
    logoSrc: z.string().min(1),
    logoAlt: z.string().min(1),
    links: z.array(navLinkSchema).min(1),
    cta: ctaLinkSchema,
  }),
  hero: z.object({
    headingLineOne: z.string().min(1),
    headingLineTwo: z.string().min(1),
    headingLineThreePrefix: z.string(),
    headingLineThreeAccent: z.string().min(1),
    subtext: z.string().min(1),
    cta: ctaLinkSchema,
  }),
  heroVisual: z.object({
    laptopSrc: z.string().min(1),
    laptopAlt: z.string().min(1),
    pills: z
      .array(
        z.object({
          id: z.string().min(1),
          label: z.string().min(1),
          icon: z.enum(["user", "check", "none"]),
        })
      )
      .min(1),
    floatingIcons: z
      .array(
        z.object({
          id: z.string().min(1),
          src: z.string().min(1),
          alt: z.string().min(1),
        })
      )
      .min(1),
  }),
  featureCards: z
    .array(
      z.object({
        id: z.string().min(1),
        title: z.string().min(1),
        description: z.string().min(1),
        shadowVariant: z.enum(["warm", "cool"]),
      })
    )
    .min(1),
  showcase: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    defaultTabId: z.string().min(1),
    tabs: z
      .array(
        z.object({
          id: z.string().min(1),
          label: z.string().min(1),
          icon: z.enum([
            "graduationCap",
            "clipboardList",
            "barChart3",
            "folderInput",
          ]),
        })
      )
      .min(1),
  }),
  cta: z.object({
    headingPrefix: z.string(),
    headingGradient: z.string().min(1),
    headingSuffix: z.string(),
    subtext: z.string().min(1),
  }),
});

const LANDING_FETCH_TIMEOUT_MS = 2000;

export async function fetchLandingContent(): Promise<LandingContent> {
  const apiBaseUrl = process.env.FASTAPI_URL?.replace(/\/+$/, "");

  if (!apiBaseUrl) {
    return LANDING_CONTENT;
  }

  try {
    const response = await fetch(`${apiBaseUrl}/api/landing`, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(LANDING_FETCH_TIMEOUT_MS),
      cache: "no-store",
    });

    if (!response.ok) {
      return LANDING_CONTENT;
    }

    const payload: unknown = await response.json();
    const parsed = landingContentSchema.safeParse(payload);

    if (!parsed.success) {
      console.error("Respons /api/landing tidak valid:", parsed.error.flatten());
      return LANDING_CONTENT;
    }

    return {
      ...parsed.data,
      showcase: {
        ...parsed.data.showcase,
        tabletScreen: LANDING_CONTENT.showcase.tabletScreen,
      },
    };
  } catch (error: unknown) {
    console.error("Gagal memuat /api/landing, menggunakan konten lokal:", error);
    return LANDING_CONTENT;
  }
}
