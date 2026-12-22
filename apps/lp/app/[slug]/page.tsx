import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { clientMetaRegistry, clientRegistry, clientSlugs } from "@/clients/registry";

// ISR: prerender at build time, then revalidate in the background so that
// clients-table changes made directly in the DB (e.g. status draft→published,
// which gates the noindex banner in LPShell) reflect within a minute without a
// full redeploy. The dashboard publish button still fires a Deploy Hook for
// immediate reflection; this is the fallback for out-of-band DB edits.
export const revalidate = 60;

export function generateStaticParams() {
  return clientSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = clientMetaRegistry[slug];
  if (!entry) return {};
  const { meta } = (await entry()).default;
  return {
    title: meta.title,
    description: meta.description,
    openGraph: {
      title: meta.title,
      description: meta.description,
      images: meta.ogpImage ? [meta.ogpImage] : undefined,
    },
  };
}

/**
 * config に `viewportFit: "cover"` があるLPだけ viewport-fit=cover を付ける。
 * これが無いと iOS で env(safe-area-inset-bottom) が 0 になり、画面下部の固定バーが
 * ホームインジケーターに重なる。未指定のLPは従来どおり（Next.js の既定の viewport）。
 */
export async function generateViewport({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Viewport> {
  const { slug } = await params;
  const entry = clientMetaRegistry[slug];
  if (!entry) return {};
  const { viewportFit } = (await entry()).default;
  return viewportFit ? { viewportFit } : {};
}

export default async function SlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = clientRegistry[slug];
  if (!entry) notFound();
  const LP = (await entry()).default;
  return <LP />;
}
