import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { clientBookingRegistry, clientMetaRegistry } from "@/clients/registry";

/**
 * 予約の確認・変更・キャンセル（`/{slug}/booking?t=<トークン>`）。
 * 予約完了メールのリンクからだけ開くページなので、LPShell は使わない
 * （広告タグ・ヒートマップを載せて LP の計測を汚さないため）。検索にも出さない。
 * 中身はクライアントごとの部品（clientBookingRegistry）。
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = clientMetaRegistry[slug];
  const title = entry ? `ご予約の確認・変更｜${(await entry()).default.meta.title}` : "ご予約の確認・変更";
  return { title, robots: { index: false, follow: false } };
}

export default async function BookingManagePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = clientBookingRegistry[slug];
  if (!entry) notFound();
  const Manage = (await entry()).default;
  // トークンを useSearchParams で読むため、Suspense で包む（静的生成時に必要）。
  return (
    <Suspense>
      <Manage />
    </Suspense>
  );
}
