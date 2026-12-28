"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { canAccessIndustry, currentMemberRole } from "@/lib/members";
import { VERCEL_DEPLOY_HOOK_URL } from "@/lib/env";
import { addDomainToProject, removeDomainFromProject } from "@/lib/vercel-domains";
import {
  INDUSTRIES,
  META_CV_EVENTS,
  type ClientStatus,
  type Industry,
  type MetaCvEvent,
} from "@shared/index";

const SLUG_RE = /^[a-z0-9-]+$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Read the industry tab from a form, falling back to fitness for unknown values. */
function readIndustry(formData: FormData): Industry {
  const v = String(formData.get("industry") ?? "");
  return (INDUSTRIES as string[]).includes(v) ? (v as Industry) : "fitness";
}

/**
 * Meta のCVイベント名。空文字は「業種の既定に従う」の意味で null に落とす
 * （bridal → Purchase / それ以外 → Lead。解決は LP 側と get_public_client が行う）。
 */
function readMetaCvEvent(formData: FormData): MetaCvEvent | null {
  const v = String(formData.get("meta_cv_event") ?? "");
  return (META_CV_EVENTS as string[]).includes(v) ? (v as MetaCvEvent) : null;
}

/** Create a new client row owned by the current user. */
export async function createClientRecord(formData: FormData) {
  const slug = String(formData.get("slug") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();

  if (!SLUG_RE.test(slug)) {
    redirect(`/new?error=${encodeURIComponent("slugは英小文字・数字・ハイフンのみ使用できます")}`);
  }
  if (!name) {
    redirect(`/new?error=${encodeURIComponent("表示名を入力してください")}`);
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // 担当外の業種で作ろうとした場合。RLS の with check でも弾かれるが、
  // そちらは「作成に失敗しました」としか言えないので、ここで理由を出す。
  const industry = readIndustry(formData);
  const { industries: allowed } = await currentMemberRole();
  if (!canAccessIndustry(allowed, industry)) {
    redirect(`/new?error=${encodeURIComponent("担当外の業種では作成できません")}`);
  }

  const { error } = await supabase.from("clients").insert({
    slug,
    name,
    status: "draft",
    industry,
    owner_user_id: user.id,
  });

  if (error) {
    const msg =
      error.code === "23505" ? "そのslugは既に使われています" : "作成に失敗しました";
    redirect(`/new?error=${encodeURIComponent(msg)}`);
  }

  revalidatePath("/");
  redirect("/");
}

/** Update tag IDs, commitad link, and cv_events for a client. */
export async function updateClientRecord(clientId: string, formData: FormData) {
  const supabase = await createClient();

  const emptyToNull = (v: FormDataEntryValue | null) => {
    const s = String(v ?? "").trim();
    return s === "" ? null : s;
  };

  const notifyEmails = String(formData.get("notify_emails") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s !== "");
  const invalidEmail = notifyEmails.find((e) => !EMAIL_RE.test(e));
  if (invalidEmail) {
    redirect(
      `/clients/${clientId}?error=${encodeURIComponent(`通知先メールアドレスの形式が正しくありません: ${invalidEmail}`)}`,
    );
  }

  const { error } = await supabase
    .from("clients")
    .update({
      name: String(formData.get("name") ?? "").trim(),
      industry: readIndustry(formData),
      meta_pixel_id: emptyToNull(formData.get("meta_pixel_id")),
      ga4_id: emptyToNull(formData.get("ga4_id")),
      gtm_id: emptyToNull(formData.get("gtm_id")),
      line_tag_id: emptyToNull(formData.get("line_tag_id")),
      meta_domain_verification: emptyToNull(formData.get("meta_domain_verification")),
      commitad_client_id: emptyToNull(formData.get("commitad_client_id")),
      meta_cv_event: readMetaCvEvent(formData),
      heatmap_enabled: formData.get("heatmap_enabled") === "on",
      notify_emails: notifyEmails,
      cv_events: {
        form_submit: formData.get("cv_form_submit") === "on",
        tel_tap: formData.get("cv_tel_tap") === "on",
        line_tap: formData.get("cv_line_tap") === "on",
      },
    })
    .eq("id", clientId);

  if (error) {
    redirect(`/clients/${clientId}?error=${encodeURIComponent("保存に失敗しました")}`);
  }

  revalidatePath(`/clients/${clientId}`);
  revalidatePath("/");
  redirect(`/clients/${clientId}?saved=1`);
}

/**
 * 店舗宛の通知メールに並べる項目と表示名（confirmation_meta.formFields）を保存する。
 * 1行＝1項目で「キー = 表示名」。日付と時間をまとめるときは「date1 + time1 = 表示名」。
 * 以前の設定にあった値の言い換え（valueLabels）・複数選択（list）は、同じキーなら引き継ぐ。
 * 空欄で保存すると formFields を消し、従来の書式に戻る。
 */
export async function updateAdminMailFields(clientId: string, formData: FormData) {
  const supabase = await createClient();
  const back = (msg: string) =>
    redirect(`/clients/${clientId}?error=${encodeURIComponent(msg)}#admin-mail-fields`);

  const { data, error: readError } = await supabase
    .from("clients")
    .select("confirmation_meta")
    .eq("id", clientId)
    .maybeSingle();
  if (readError || !data) back("保存に失敗しました");

  const meta: Record<string, unknown> = { ...((data!.confirmation_meta as Record<string, unknown> | null) ?? {}) };
  const previous = new Map(
    (Array.isArray(meta.formFields) ? (meta.formFields as Record<string, unknown>[]) : []).map((f) => [
      String(f.name),
      f,
    ]),
  );

  const fields: Record<string, unknown>[] = [];
  const rows = String(formData.get("admin_form_fields") ?? "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l !== "");
  for (const row of rows) {
    const m = row.match(/^([A-Za-z0-9_]+)(?:\s*\+\s*([A-Za-z0-9_]+))?\s*=\s*(.+)$/);
    if (!m) back(`「${row}」の書き方が正しくありません（例: kana = フリガナ）`);
    const [, name, time, label] = m!;
    const prev = previous.get(name);
    const field: Record<string, unknown> = { name, label: label.trim() };
    if (time) field.time = time;
    if (prev?.valueLabels) field.valueLabels = prev.valueLabels;
    if (prev?.list) field.list = prev.list;
    fields.push(field);
  }

  if (fields.length) meta.formFields = fields;
  else delete meta.formFields;

  const { error } = await supabase.from("clients").update({ confirmation_meta: meta }).eq("id", clientId);
  if (error) back("保存に失敗しました");

  revalidatePath(`/clients/${clientId}`);
  redirect(`/clients/${clientId}?saved=1#admin-mail-fields`);
}

/**
 * お客様宛の確認メール（フォーム送信者に届く自動返信）の件名・本文・末尾の注記・全文指定を保存する。
 * confirmation_meta の該当4キーだけを書き換え、ほかの設定（店舗宛メールの書式など）は残す。
 * 空欄で保存したキーは消す＝共通の既定文面に戻る。
 */
export async function updateConfirmationMail(clientId: string, formData: FormData) {
  const supabase = await createClient();

  const { data, error: readError } = await supabase
    .from("clients")
    .select("confirmation_meta")
    .eq("id", clientId)
    .maybeSingle();
  if (readError || !data) {
    redirect(`/clients/${clientId}?error=${encodeURIComponent("保存に失敗しました")}`);
  }

  const meta: Record<string, unknown> = { ...((data.confirmation_meta as Record<string, unknown> | null) ?? {}) };

  const subject = String(formData.get("confirmation_subject") ?? "").trim();
  if (subject) meta.confirmationSubject = subject;
  else delete meta.confirmationSubject;

  // 1行＝1要素。行末の空白は落とし、末尾の空行は捨てる（途中の空行は段落の区切りとして残す）。
  const lines = String(formData.get("confirmation_lines") ?? "")
    .split(/\r?\n/)
    .map((l) => l.trimEnd());
  while (lines.length && lines[lines.length - 1] === "") lines.pop();
  while (lines.length && lines[0] === "") lines.shift();
  if (lines.length) meta.confirmationLines = lines;
  else delete meta.confirmationLines;

  // 全文指定（confirmationBody）。入れると form-submit はこれだけを本文にし、宛名・本文・注記は付けない。
  const body = String(formData.get("confirmation_body") ?? "")
    .split(/\r?\n/)
    .map((l) => l.trimEnd());
  while (body.length && body[body.length - 1] === "") body.pop();
  while (body.length && body[0] === "") body.shift();
  if (body.length) meta.confirmationBody = body;
  else delete meta.confirmationBody;

  const footer = String(formData.get("confirmation_footer") ?? "").trim();
  if (footer) meta.confirmationFooter = footer;
  else delete meta.confirmationFooter;

  const { error } = await supabase.from("clients").update({ confirmation_meta: meta }).eq("id", clientId);
  if (error) {
    redirect(`/clients/${clientId}?error=${encodeURIComponent("保存に失敗しました")}`);
  }

  revalidatePath(`/clients/${clientId}`);
  redirect(`/clients/${clientId}?saved=1#confirmation-mail`);
}

/** Toggle publish state and fire the Vercel Deploy Hook to rebuild the LP site. */
export async function setPublishState(clientId: string, next: ClientStatus) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("clients")
    .update({ status: next })
    .eq("id", clientId);

  if (error) {
    redirect(`/clients/${clientId}?error=${encodeURIComponent("公開状態の更新に失敗しました")}`);
  }

  await fireDeployHook();

  revalidatePath(`/clients/${clientId}`);
  revalidatePath("/");
  redirect(`/clients/${clientId}?saved=1`);
}

/**
 * 顧客枠を削除する。submissions / heatmap_* は on delete cascade で一緒に消える。
 * 公開中は事故防止のため拒否する（先に非公開へ戻す）。
 * 独自ドメインを持つ場合は Vercel 側のドメイン登録も外す。
 */
export async function deleteClientRecord(clientId: string) {
  const supabase = await createClient();

  const { data: current } = await supabase
    .from("clients")
    .select("status, custom_domain")
    .eq("id", clientId)
    .maybeSingle();
  if (!current) redirect("/");
  if (current.status === "published") {
    redirect(
      `/clients/${clientId}?error=${encodeURIComponent("公開中のLPは削除できません。先に「非公開」にしてください")}`,
    );
  }

  const { data: deleted, error } = await supabase
    .from("clients")
    .delete()
    .eq("id", clientId)
    .select("id");
  if (error || !deleted?.length) {
    redirect(`/clients/${clientId}?error=${encodeURIComponent("削除に失敗しました")}`);
  }

  if (current.custom_domain) await removeDomainFromProject(current.custom_domain);

  revalidatePath("/");
  redirect("/");
}

/** Update a client's custom domain + canonical flag, syncing the Vercel LP project. */
export async function updateCustomDomain(clientId: string, formData: FormData) {
  const supabase = await createClient();

  const domain = String(formData.get("custom_domain") ?? "")
    .trim()
    .toLowerCase();
  const canonical = formData.get("use_custom_domain_as_canonical") === "on";

  const { data: current } = await supabase
    .from("clients")
    .select("custom_domain")
    .eq("id", clientId)
    .maybeSingle();
  const previousDomain = current?.custom_domain ?? null;

  if (domain && domain !== previousDomain) {
    const result = await addDomainToProject(domain);
    if (!result.ok) {
      redirect(
        `/clients/${clientId}?error=${encodeURIComponent(result.error ?? "ドメイン追加に失敗しました")}`,
      );
    }
  }
  if (previousDomain && previousDomain !== domain) {
    await removeDomainFromProject(previousDomain);
  }

  const { error } = await supabase
    .from("clients")
    .update({
      custom_domain: domain || null,
      use_custom_domain_as_canonical: domain ? canonical : false,
    })
    .eq("id", clientId);

  if (error) {
    redirect(`/clients/${clientId}?error=${encodeURIComponent("ドメイン設定の保存に失敗しました")}`);
  }

  await fireDeployHook();

  revalidatePath(`/clients/${clientId}`);
  redirect(`/clients/${clientId}?saved=1`);
}

async function fireDeployHook() {
  if (!VERCEL_DEPLOY_HOOK_URL) {
    console.warn("[dashboard] VERCEL_DEPLOY_HOOK_URL 未設定 — デプロイをスキップしました");
    return;
  }
  try {
    await fetch(VERCEL_DEPLOY_HOOK_URL, { method: "POST" });
  } catch (e) {
    console.error("[dashboard] Deploy Hook 発火に失敗:", e);
  }
}
