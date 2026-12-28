import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ConfirmButton from "../../members/ConfirmButton";
import {
  deleteClientRecord,
  setPublishState,
  updateClientRecord,
  updateAdminMailFields,
  updateConfirmationMail,
  updateCustomDomain,
} from "../../actions";
import { getDomainStatus, type DomainStatus } from "@/lib/vercel-domains";
import {
  DEFAULT_META_CV_EVENT,
  INDUSTRIES,
  INDUSTRY_LABEL,
  META_CV_EVENTS,
  publicLpUrl,
  type ClientRecord,
} from "@shared/index";

const STATUS_LABEL: Record<string, string> = {
  draft: "下書き",
  published: "公開中",
  unpublished: "非公開",
};

export default async function ClientDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const { id } = await params;
  const { error: errMsg, saved } = await searchParams;

  const supabase = await createClient();
  const { data } = await supabase.from("clients").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const client = data as ClientRecord;

  const update = updateClientRecord.bind(null, client.id);
  const publish = setPublishState.bind(null, client.id, "published");
  const unpublish = setPublishState.bind(null, client.id, "unpublished");
  const remove = deleteClientRecord.bind(null, client.id);
  const domainUpdate = updateCustomDomain.bind(null, client.id);
  const confirmationUpdate = updateConfirmationMail.bind(null, client.id);
  const adminFieldsUpdate = updateAdminMailFields.bind(null, client.id);
  const mailMeta = (client.confirmation_meta ?? {}) as Record<string, unknown>;
  const mailLines = Array.isArray(mailMeta.confirmationLines) ? (mailMeta.confirmationLines as string[]) : [];
  const mailBody = Array.isArray(mailMeta.confirmationBody) ? (mailMeta.confirmationBody as string[]) : [];
  const mailOverrides = confirmationOverrides(mailMeta);
  const adminFieldsText = (Array.isArray(mailMeta.formFields) ? (mailMeta.formFields as Record<string, unknown>[]) : [])
    .map((f) => `${f.name}${f.time ? ` + ${f.time}` : ""} = ${f.label}`)
    .join("\n");
  // 全文指定で {{項目名}} に使えるキー。LPのフォーム定義はダッシュボードから読めないので、
  // 直近の送信データに実際に入っているキーを見本として出す。
  const { data: recent } = await supabase
    .from("submissions")
    .select("form_data")
    .eq("client_id", client.id)
    .eq("event_type", "form_submit")
    .order("occurred_at", { ascending: false })
    .limit(20);
  const formKeys = [
    ...new Set(
      (recent ?? []).flatMap((r) => Object.keys((r.form_data as Record<string, unknown> | null) ?? {})),
    ),
  ].filter((k) => !STAFF_ONLY_KEYS.has(k));
  const domainStatus = client.custom_domain ? await getDomainStatus(client.custom_domain) : null;
  // 独自ドメインがあればそちら、無ければ業種で fitness-lp / bridal-lp に振り分ける。
  const lpUrl = publicLpUrl(client);

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <Link href="/" className="text-sm text-neutral-500 hover:text-neutral-800">
        ← 一覧に戻る
      </Link>

      <div className="mb-6 mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold text-navy">{client.name}</h1>
          <p className="text-sm text-neutral-500">/{client.slug}</p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-600">
            {STATUS_LABEL[client.status]}
          </span>
          <Link
            href={`/clients/${client.id}/heatmap`}
            className="rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50"
          >
            ヒートマップ
          </Link>
          {/* 下書き・非公開でも開けるようにしておく（LPShell が noindex を出すだけで表示はされる）。 */}
          <a
            href={lpUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50"
          >
            公開ページを開く ↗
          </a>
        </div>
      </div>

      {saved ? (
        <p className="mb-4 rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">
          保存しました
        </p>
      ) : null}
      {errMsg ? (
        <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{errMsg}</p>
      ) : null}

      {/* 公開状態の切替 */}
      <section className="mb-8 rounded-lg border border-neutral-200 bg-white p-5">
        <h2 className="mb-1 text-sm font-semibold">公開状態</h2>
        <p className="mb-3 text-xs text-neutral-500">
          切替時に Vercel Deploy Hook が発火し、LPサイトが再ビルドされます。
        </p>
        <p className="mb-4 break-all text-xs text-neutral-500">
          公開URL:{" "}
          <a href={lpUrl} target="_blank" rel="noreferrer" className="text-navy underline">
            {lpUrl}
          </a>
        </p>
        <div className="flex gap-3">
          {client.status === "published" ? (
            <form action={unpublish}>
              <button className="rounded-md border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-medium text-amber-700 transition hover:bg-amber-100">
                非公開にする
              </button>
            </form>
          ) : (
            <form action={publish}>
              <button className="rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white transition hover:opacity-90">
                公開する
              </button>
            </form>
          )}
        </div>
      </section>

      {/* 独自ドメイン */}
      <form
        action={domainUpdate}
        className="mb-8 space-y-4 rounded-lg border border-neutral-200 bg-white p-5"
      >
        <h2 className="text-sm font-semibold">独自ドメイン</h2>
        <Field
          label="独自ドメイン"
          name="custom_domain"
          defaultValue={client.custom_domain}
          placeholder="example.com"
        />
        <Toggle
          label="このドメインを正規URLにする（DNS設定・公開済みの確認後にON）"
          name="use_custom_domain_as_canonical"
          defaultChecked={client.use_custom_domain_as_canonical}
        />
        {client.custom_domain && (
          <div className="rounded-md bg-neutral-50 p-3 text-xs text-neutral-600">
            <p className="font-medium">{domainStatusLabel(domainStatus)}</p>
            {(!domainStatus || !domainStatus.verified || domainStatus.misconfigured) && (
              <DnsInstructions domain={client.custom_domain} />
            )}
          </div>
        )}
        <button
          type="submit"
          className="w-full rounded-md bg-navy px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
        >
          ドメイン設定を保存
        </button>
      </form>

      {/* タグ・連携設定 */}
      <form action={update} className="space-y-6">
        <section className="rounded-lg border border-neutral-200 bg-white p-5">
          <h2 className="mb-4 text-sm font-semibold">基本情報</h2>
          <Field label="表示名" name="name" defaultValue={client.name} required />
          <div className="mt-4">
            <label htmlFor="industry" className="mb-1 block text-sm font-medium">
              業種
            </label>
            <select
              id="industry"
              name="industry"
              defaultValue={client.industry ?? "fitness"}
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-navy"
            >
              {INDUSTRIES.map((key) => (
                <option key={key} value={key}>
                  {INDUSTRY_LABEL[key]}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-neutral-500">
              一覧のタブ分けに使います。LPの表示・タグ注入には影響しません。
            </p>
          </div>
        </section>

        <section className="space-y-4 rounded-lg border border-neutral-200 bg-white p-5">
          <h2 className="text-sm font-semibold">計測タグ</h2>
          <Field
            label="Meta Pixel ID"
            name="meta_pixel_id"
            defaultValue={client.meta_pixel_id}
            placeholder="000000000000000"
          />
          <Field label="GA4 測定ID" name="ga4_id" defaultValue={client.ga4_id} placeholder="G-XXXXXXX" />
          <Field label="GTM ID" name="gtm_id" defaultValue={client.gtm_id} placeholder="GTM-XXXXXXX" />
          <Field label="LINEタグ ID" name="line_tag_id" defaultValue={client.line_tag_id} />
          <Field
            label="Meta ドメイン認証コード"
            name="meta_domain_verification"
            defaultValue={client.meta_domain_verification}
          />
        </section>

        <section className="space-y-3 rounded-lg border border-neutral-200 bg-white p-5">
          <h2 className="text-sm font-semibold">ヒートマップ分析</h2>
          <p className="text-xs text-neutral-500">
            クリック位置とスクロール到達を自社計測で集計します（外部サービスは使いません）。
            保存するのは座標・押されたボタンの文字・到達深さだけで、入力欄の中身や録画は
            保存しません。
          </p>
          <p className="text-xs text-neutral-500">
            <strong className="font-medium text-neutral-700">既定はOFFです。</strong>
            分析したい案件だけONにしてください。全案件で回すと、使わないデータで
            DBの無料枠を削ることになります（フォーム送信の記録と同じDBです）。
            分析が終わったらOFFに戻して構いません。
          </p>
          <Toggle
            label="ヒートマップを計測する"
            name="heatmap_enabled"
            defaultChecked={client.heatmap_enabled}
          />
          <p className="text-xs text-neutral-500">
            集計結果は{" "}
            <Link href={`/clients/${client.id}/heatmap`} className="text-navy underline">
              ヒートマップ画面
            </Link>{" "}
            で見られます。
          </p>
        </section>

        <section className="space-y-3 rounded-lg border border-neutral-200 bg-white p-5">
          <h2 className="text-sm font-semibold">Meta CVイベント</h2>
          <p className="text-xs text-neutral-500">
            フォーム送信が完了したときに Meta ピクセルへ送るイベント名です。広告の最適化対象に
            合わせて運用担当が選びます。「業種の既定」のままにしておくと、ブライダルは
            Purchase、それ以外は Lead になります。
          </p>
          <label className="block">
            <span className="mb-1 block text-xs text-neutral-600">イベント名</span>
            <select
              name="meta_cv_event"
              defaultValue={client.meta_cv_event ?? ""}
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
            >
              <option value="">
                業種の既定（{DEFAULT_META_CV_EVENT[client.industry ?? "fitness"]}）
              </option>
              {META_CV_EVENTS.map((e) => (
                <option key={e} value={e}>
                  {e}
                </option>
              ))}
            </select>
          </label>
          <p className="text-xs text-neutral-500">
            Purchase は本来 value / currency が必須のイベントです。金額を付けていないため
            イベントマネージャに警告が出ますが、件数は計上されます（価値ベースの最適化は使えません）。
          </p>
        </section>

        <section className="space-y-3 rounded-lg border border-neutral-200 bg-white p-5">
          <h2 className="text-sm font-semibold">CVイベント</h2>
          <Toggle label="フォーム送信" name="cv_form_submit" defaultChecked={client.cv_events?.form_submit} />
          <Toggle label="電話タップ" name="cv_tel_tap" defaultChecked={client.cv_events?.tel_tap} />
          <Toggle label="LINEタップ" name="cv_line_tap" defaultChecked={client.cv_events?.line_tap} />
        </section>

        <section className="rounded-lg border border-neutral-200 bg-white p-5">
          <h2 className="mb-4 text-sm font-semibold">CommitAd 連携</h2>
          <Field
            label="CommitAd クライアントID"
            name="commitad_client_id"
            defaultValue={client.commitad_client_id}
            placeholder="CV転送先の識別子"
          />
        </section>

        <section className="rounded-lg border border-neutral-200 bg-white p-5">
          <h2 className="mb-1 text-sm font-semibold">フォーム通知メール</h2>
          <p className="mb-4 text-xs text-neutral-500">
            フォーム送信があった際に社内担当へ通知メールを送ります。複数のアドレスに送りたい場合はカンマ区切りで入力してください（例:
            a@example.com, b@example.com）。未設定の場合は通知メールは送信されません（入力者への確認メールには影響しません）。
          </p>
          <Field
            label="通知先メールアドレス（複数可・カンマ区切り）"
            name="notify_emails"
            defaultValue={client.notify_emails?.join(", ") ?? ""}
            placeholder="tantou@example.com, tantou2@example.com"
          />
        </section>

        <button
          type="submit"
          className="w-full rounded-md bg-navy px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
        >
          設定を保存
        </button>
      </form>

      {/* 店舗宛の通知メールの項目名 */}
      <form
        id="admin-mail-fields"
        action={adminFieldsUpdate}
        className="mt-6 space-y-3 rounded-lg border border-neutral-200 bg-white p-5"
      >
        <h2 className="text-sm font-semibold">店舗宛の通知メールの項目名</h2>
        <p className="text-xs text-neutral-500">
          通知メールの「お問い合わせ内容」に、ここに書いた順・表示名で項目が並びます。
          書いていない項目は「kana: テスト」のように英字のまま末尾に付くので、フォームの項目はすべて書いてください。
          空欄にすると従来の書式に戻ります。
        </p>
        <p className="text-xs text-neutral-500">
          1行に1項目、<span className="font-mono">キー = 表示名</span>。日付と時間を1行にまとめるときは{" "}
          <span className="font-mono">date1 + time1 = 体験希望日 第一希望</span>。
          {formKeys.length > 0 ? (
            <>
              {" "}使えるキー（直近の送信より）:{" "}
              <span className="font-mono text-neutral-700">{formKeys.join(" ")}</span>
            </>
          ) : null}
        </p>
        <p className="text-xs text-neutral-500">
          お客様宛の確認メールで「本文の全文指定」を使っていない場合は、この項目がお客様宛メールにも控えとして付きます。
        </p>
        <textarea
          name="admin_form_fields"
          rows={12}
          defaultValue={adminFieldsText}
          placeholder={"name = お名前\nemail = メールアドレス\ntel = 電話番号\ndate1 + time1 = 第一希望\nnote = ご質問・ご相談内容"}
          className="w-full rounded-md border border-neutral-300 px-3 py-2 font-mono text-xs leading-relaxed outline-none focus:border-navy"
        />
        <button
          type="submit"
          className="w-full rounded-md bg-navy px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
        >
          項目名を保存
        </button>
      </form>

      {/* お客様宛の確認メール */}
      <form
        id="confirmation-mail"
        action={confirmationUpdate}
        className="mt-6 space-y-4 rounded-lg border border-neutral-200 bg-white p-5"
      >
        <div>
          <h2 className="text-sm font-semibold">お客様宛の確認メール</h2>
          <p className="mt-1 text-xs text-neutral-500">
            フォームを送信したお客様に自動で届くメールです（メールアドレスが入力された場合のみ）。
            空欄の項目は共通の既定文面になります。保存すると次の送信から反映されます。
          </p>
        </div>
        {mailOverrides.length > 0 ? (
          <p className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-800">
            この顧客には専用のメール書式（{mailOverrides.join("・")}）が設定されているため、
            ここで変えられるのは件名と全文指定だけです。上の本文・注記は反映されません。
          </p>
        ) : null}
        <Field
          label="件名"
          name="confirmation_subject"
          defaultValue={typeof mailMeta.confirmationSubject === "string" ? mailMeta.confirmationSubject : ""}
          placeholder={`【${client.name}】お申し込みを受け付けました`}
        />
        <label className="block">
          <span className="mb-1 block text-sm font-medium">本文</span>
          <textarea
            name="confirmation_lines"
            rows={12}
            defaultValue={mailLines.join("\n")}
            placeholder={DEFAULT_CONFIRMATION_LINES.join("\n")}
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm leading-relaxed outline-none focus:border-navy"
          />
          <span className="mt-1 block text-xs text-neutral-500">
            先頭の「◯◯ 様」（お客様のお名前）は自動で入ります。改行はそのままメールの改行になります。
            {"{{name}}"} でお名前、{"{{clientName}}"} で表示名（{client.name}）に置き換わります。
          </span>
        </label>
        <Field
          label="末尾の注記（灰色の小さい文字）"
          name="confirmation_footer"
          defaultValue={typeof mailMeta.confirmationFooter === "string" ? mailMeta.confirmationFooter : ""}
          placeholder={DEFAULT_CONFIRMATION_FOOTER}
        />
        <div className="space-y-2 rounded-md border border-neutral-200 bg-neutral-50 p-4">
          <h3 className="text-sm font-semibold">本文の全文指定（入力内容を差し込む場合）</h3>
          <p className="text-xs text-neutral-500">
            お申し込み内容をメールに載せたいときはこちらに書きます。<strong className="font-medium text-neutral-700">入力すると、
            上の本文・末尾の注記・先頭の「◯◯ 様」は使われず、ここに書いた文面だけがそのまま届きます</strong>（件名は上の欄のまま）。
            空欄にすると上の本文に戻ります。
          </p>
          <p className="text-xs text-neutral-500">
            {"{{項目名}}"} と書くと、お客様の入力内容に置き換わります。日付は「2026年06月30日」、
            「18:00」のような時刻は「18時」の形で入ります。入力されなかった項目は空になります。
          </p>
          <p className="text-xs text-neutral-500">
            使える項目名（直近の送信より）:{" "}
            {formKeys.length > 0 ? (
              <span className="font-mono text-neutral-700">{formKeys.map((k) => `{{${k}}}`).join(" ")}</span>
            ) : (
              "まだ送信がないため表示できません。LPの config.ts のフォーム項目の name を使います。"
            )}
          </p>
          <textarea
            name="confirmation_body"
            rows={16}
            defaultValue={mailBody.join("\n")}
            placeholder={"{{name}}様\n\nこの度は、お申し込みいただきありがとうございます。\n\n===========\nお問い合わせ内容\n\nお名前：{{name}} 様\n電話番号：{{tel}}\n==========="}
            className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 font-mono text-xs leading-relaxed outline-none focus:border-navy"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-md bg-navy px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
        >
          確認メールを保存
        </button>
      </form>

      {client.status !== "published" ? (
        <form action={remove} className="mt-6 rounded-lg border border-red-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-red-700">この顧客を削除</h2>
          <p className="mt-1 text-xs text-neutral-500">
            CVデータ・ヒートマップも一緒に消えます。元に戻せません。
            {client.custom_domain ? " 独自ドメインの登録も外れます。" : ""}
          </p>
          <ConfirmButton
            message={`「${client.name}」を削除します。CVデータとヒートマップも消え、元に戻せません。よろしいですか？`}
            className="mt-3 rounded-md border border-red-300 px-3 py-1.5 text-sm font-medium text-red-700 transition hover:bg-red-50"
          >
            削除する
          </ConfirmButton>
        </form>
      ) : null}
    </main>
  );
}

function Field({
  label,
  name,
  defaultValue,
  placeholder,
  required,
}: {
  label: string;
  name: string;
  defaultValue?: string | null;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      <input
        id={name}
        name={name}
        required={required}
        defaultValue={defaultValue ?? ""}
        placeholder={placeholder}
        className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-navy"
      />
    </div>
  );
}

function domainStatusLabel(status: DomainStatus | null): string {
  if (!status) return "設定待ち — Vercel連携が未設定、または反映待ちです";
  if (status.verified && !status.misconfigured) return "公開済み — DNSは正しく設定されています";
  if (status.misconfigured) return "確認中 — DNSレコードの反映を待っています（反映まで最大48時間）";
  return "設定待ち — 下記のレコードをドメイン管理画面に追加してください";
}

function DnsInstructions({ domain }: { domain: string }) {
  const isApex = domain.split(".").length <= 2;
  const host = isApex ? "@" : domain.split(".")[0];
  return (
    <ol className="mt-2 list-decimal space-y-1 pl-4 text-neutral-600">
      <li>
        ドメインを購入・管理している事業者（お名前.com、Google Domainsなど）の管理画面にログインしてください（不明な場合は購入時の請求メールを検索すると事業者が分かります）。
      </li>
      <li>
        DNS設定画面で以下のレコードを追加してください。
        <div className="mt-1 rounded bg-neutral-100 p-2 font-mono">
          種別: {isApex ? "A" : "CNAME"}　ホスト: {host}　値:{" "}
          {isApex ? "76.76.21.21" : "cname.vercel-dns.com"}
        </div>
      </li>
      <li>反映まで数分〜48時間かかります。反映後、自動的に「公開済み」の表示に切り替わります。</li>
    </ol>
  );
}

function Toggle({
  label,
  name,
  defaultChecked,
}: {
  label: string;
  name: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked ?? false}
        className="h-4 w-4 rounded border-neutral-300 accent-navy"
      />
      {label}
    </label>
  );
}

/** 社内用に form-submit が書き足すキー（form-submit の STAFF_ONLY_KEYS と同じ）。お客様宛には出さないので見本から外す。 */
const STAFF_ONLY_KEYS = new Set(["calendar_error", "booking_token", "calendar_event_id", "booking_status", "stance_tag"]);

/** form-submit の既定文面（`DEFAULT_CONFIRMATION_LINES` / `DEFAULT_CONFIRMATION_FOOTER`）。入力欄の見本に出す。 */
const DEFAULT_CONFIRMATION_LINES = [
  "{{clientName}} へのお申し込み・お問い合わせを受け付けました。",
  "担当より追ってご連絡いたしますので、今しばらくお待ちください。",
];
const DEFAULT_CONFIRMATION_FOOTER = "※このメールは送信専用です。返信いただいてもご対応できません。";

/**
 * 本文・注記の設定より優先される専用書式（form-submit の buildConfirmationHtml の分岐順）。
 * これらがあると、ダッシュボードで編集した本文はお客様に届かないので画面で知らせる。
 */
function confirmationOverrides(meta: Record<string, unknown>): string[] {
  const out: string[] = [];
  if (meta.letter) out.push("予約確定レター");
  if (meta.stores && meta.menu && meta.duration) out.push("店舗・メニュー付きの予約書式");
  if (meta.bookingCard || (meta.scheduled as Record<string, unknown> | undefined)?.bookingCard) out.push("カード型の予約メール");
  return out;
}
