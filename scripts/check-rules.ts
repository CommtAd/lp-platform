/**
 * CI rule check (implementation-brief-01.md §7).
 *
 * Every `apps/lp/clients/<slug>/` must use LPShell and LPForm — the two
 * mandatory building blocks: LPShell injects tags / noindex / UTM capture,
 * LPForm fixes the submission target. An LP that bypasses either silently
 * loses platform functionality, so we fail the build here.
 *
 * LPShell must be imported by `page.tsx` itself; LPForm may live in any `.tsx`
 * of the LP folder (see the note on REQUIRED_IN_FOLDER below).
 *
 * Exception: an LP whose conversions are handled by an external booking system
 * (the CTA links out instead of posting to LPForm) can be added to
 * FORM_EXEMPT. LPShell stays mandatory even then — only the LPForm requirement
 * is waived, per an explicit per-client opt-in.
 */
import { readdirSync, readFileSync, existsSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const clientsDir = join(root, "apps/lp/clients");

/**
 * LPShell は page.tsx が直接 import すること（ページ全体を包む役目なので、
 * 位置がずれると noindex / タグ注入が効かなくなる）。
 *
 * LPForm は **LPフォルダ内のどのファイルでもよい**。フォーム前後の状態を持つLPは
 * page.tsx が server component のままでは書けず、同フォルダの client component に
 * LPForm を置く必要がある（`pilates` の集客シミュレーションが実例。入力 → 日程予約 →
 * 結果公開でフォーム後の画面が切り替わる）。
 * 「LPが独自フォームを手作りして送信先を差し替える」ことを防ぐ目的は、
 * フォルダ内のどこかに LPForm があることを求めれば同じく達成できる。
 */
const REQUIRED_IN_PAGE = ["LPShell"] as const;
const REQUIRED_IN_FOLDER = ["LPForm"] as const;

/**
 * Slugs intentionally shipped without an on-page LPForm because conversions are
 * routed to an external booking widget. LPShell remains required for these.
 */
const FORM_EXEMPT = new Set<string>([
  "soelu-togoshiginza",
  // 予約導線をSOELU公式の予約システム（mypage.soelu.com）に接続。戸越銀座店と同一導線。
  "soelu-test",
  "days-pilates",
  "bee-pilates-ebisu",
  "bee-pilates-okusawa",
  // 構成案 §16「予約ボタンはすべてhacomonoの店舗別ウィジェットへ接続」による。
  // 店舗別に別LPを作る運用のため slug は店舗名サフィックス付き。
  "pilates-rinne-ebina",
  "pilates-rinne-tsujido",
  // 予約導線をhacomono店舗別ウィジェットに接続（顧客要望、2026-08-07）。
  "training-studio-arcs",
  // 予約導線を外部 STORES 予約に接続（顧客要望、2026-08）。
  "estudio",
  // 予約導線を外部 Hacomono 予約に接続（顧客要望、2026-08）。名古屋伏見店とは別オーナー・別LP。
  "beat-pilates-toyota",
  // 豊田店のMeta広告用LP。既存の豊田店LPと同じ hacomono 体験予約へ接続する（2026-10-03）。
  "beat-pilates-toyota2",
  // SAKURA青葉台店のMeta広告用LP。CTAはハコモノの青葉台店・体験予約ページへ直接遷移（2026-10-14）。
  "sakura-aobadai",
  // 予約導線を公式サイトと同じ hacomono（sanare-pilates.hacomono.jp）へ接続。
  // 店舗と日時は遷移先で選ぶため、LP側にフォームを持たない（2026-09-15）。
  "seren-pilates",
  // 予約導線を公式サイトと同じ予約システム（mypage.pilates-ivy.jp）へ接続。
  // ページ内フォームは非表示にし、CTAはすべて藤沢店の予約ページへ送る
  // （2026-09-29、顧客判断）。config の `form` はデータごと残してあるので、
  // フォームに戻すときはこの行を消すこと。
  "ivy-fujisawa",
  // IVY藤沢店の通常訴求LP（2026-12-15 に作り替え。旧クリスマス版は ivy-christmas に残る）。
  // 予約は公式サイトと同じ予約ページ（mypage.pilates-ivy.jp）で受けるため、ページ内フォームは持たない。
  "ivy-test",
  // ダッシュボード「IVY藤沢店ver2」。ivy-test と同じLPを本番用のslugへ移したもの（2026-12-17）。
  // 予約は ivy-test と同じ予約ページで受けるため、ページ内フォームは持たない。
  "studio-ivy-fujisawa",
  // IVY相模大野店。予約は外部の予約ページ（mypage.pilates-ivy.jp の相模大野店）で受けるため、
  // ページ内フォームは持たない（2026-12-16、ご依頼の指示。URLは2026-12-25に設定）。
  "ivy-sagamiono",
  // ダッシュボード「IVY藤沢クリスマス」。旧 ivy-test の内容を引き継ぎ、同じ予約ページへ直接遷移（2026-12-10）。
  "ivy-christmas",
  // 予約導線を hacomono（pilates-ism.hacomono.jp）の麻布十番店スケジュールへ接続
  // （2026-10-15、顧客判断）。config の `form` はデータごと残してあるので、
  // フォームに戻すときはこの行を消すこと。
  "ism-azabujuban",
  // sakura-tokyo のABテスト用の別LP（2026-11-02。12-21 にスワイプから縦長の1枚LPへ）。CTAは通常版と同じ
  // 予約サイト（reserve.commitad.com）へ遷移し、ページ内フォームを持たない。
  "sakura-tokyo2",
  // Swan蒲郡店（新規オープン）のMeta広告用LP。CTAはすべて hacomono の予約ページへ遷移。
  // 予約URLは config の `reserve.url` 1か所で管理（自由枠ウィジェットのURL確定待ち、2026-11-24）。
  "swan-pilates-gamagori",
  // COCOLANCE市川店のMeta広告用LP。CTAはすべて hacomono の予約ページへ遷移（顧客指示でフォーム削除、2026-12-01）。
  // 予約URLは config の `reserve.url` 1か所で管理（URL確定待ち）。
  "cocolance-ichikawa",
  // Michelle PILATES 四條畷のMeta広告用LP。CTAはすべて hacomono の体験予約へ遷移（2026-12-01）。
  // 予約URLは config の `reserve.url` 1か所で管理（hacomono widgets/2、顧客から受領）。
  "michelle-pilates-shijonawate",
  // Swan西尾店・刈谷店（2店舗合同）のMeta広告用LP。CTAはすべて hacomono の店舗別体験予約へ遷移（2026-12-15）。
  // 予約URLは config の `stores[].reserveUrl` だけで管理（西尾 widgets/4・刈谷 widgets/3、顧客から受領）。
  "swan-kariya-nisio",
  // Pilates KASANE MEGAドン・キホーテUNY岐阜店のMeta広告用LP。CTAはすべて公式サイトと同じ
  // hacomono の岐阜店・体験予約へ遷移（2026-12-16、指示書）。URLは config の `reserve.url` 1か所で管理。
  "kasane-gihu",
  // Pilates KASANE バロー豊橋店のMeta広告用LP。CTAはすべて予約サイト（reserve.commitad.com）の
  // 豊橋店・体験メニューへ遷移し、ページ内フォームは外した（2026-12-18、ご依頼の指示）。
  // config の `form` はデータごと残してあるので、フォームに戻すときはこの行を消すこと。
  "kasane-toyohashi",
  // Swan桜町店（女性専用・少人数制）のMeta広告用LP。CTAはすべて hacomono の桜町店・体験予約へ遷移（2026-12-16）。
  // 予約URLは config の `ctaUrl` 1か所で管理（widgets/5、依頼書の記入欄から）。
  "swan-sakuramachi",
  // Pilates E-studio（参宮橋・女性専用）のMeta広告用LP。CTAはすべてSTORES予約の体験メニュー（980円）へ遷移（2026-12-21）。
  // 予約URLは config の `ctaUrl` 1か所で管理。既存の `estudio`（パターンA・2回体験）とは別LP。
  "estudio2",
  // Calia（カリア）阪急洛西口の新春キャンペーンLP。CTAはすべて公式サイトと同じ hacomono の
  // スケジュールページ（grid.hacomono.jp）へ遷移する（2026-12-22）。予約URLは config の `reserve.url` 1か所。
  "calia-pilates",
]);

function clientSlugs(): string[] {
  return readdirSync(clientsDir).filter((entry) => {
    const full = join(clientsDir, entry);
    return statSync(full).isDirectory() && existsSync(join(full, "page.tsx"));
  });
}

const failures: string[] = [];

/** LPフォルダ直下の .tsx をすべて連結して返す（LPForm の所在探索用）。 */
function folderSource(slug: string): string {
  const dir = join(clientsDir, slug);
  return readdirSync(dir)
    .filter((f) => f.endsWith(".tsx"))
    .map((f) => readFileSync(join(dir, f), "utf8"))
    .join("\n");
}

for (const slug of clientSlugs()) {
  const pageSrc = readFileSync(join(clientsDir, slug, "page.tsx"), "utf8");
  const imports = (name: string, src: string) =>
    new RegExp(`import\\s+${name}\\b`).test(src);

  const missingInPage = REQUIRED_IN_PAGE.filter((name) => !imports(name, pageSrc));
  if (missingInPage.length > 0) {
    failures.push(`  ${slug}/page.tsx is missing import(s): ${missingInPage.join(", ")}`);
  }

  if (!FORM_EXEMPT.has(slug)) {
    const src = folderSource(slug);
    const missing = REQUIRED_IN_FOLDER.filter((name) => !imports(name, src));
    if (missing.length > 0) {
      failures.push(`  ${slug}/ is missing import(s): ${missing.join(", ")}`);
    }
  }
}

if (failures.length > 0) {
  console.error(
    "check-rules FAILED — page.tsx must import LPShell, and the LP folder must import LPForm:",
  );
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log(
  `check-rules passed — ${clientSlugs().length} client page(s) checked ` +
    `(${FORM_EXEMPT.size} form-exempt, LPShell required for all).`,
);
