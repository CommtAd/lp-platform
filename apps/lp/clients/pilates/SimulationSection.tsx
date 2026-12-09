"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import LPForm, { type LPFormField } from "@/components/LPForm";
import BookingCalendar, { formatSlot, type ScheduleConfig } from "./BookingCalendar";

/**
 * 集客シミュレーション導線。
 *
 * 入力 → 獲得見込みを表示（同じ画面の下に予約カレンダー）→ 予約完了。
 *
 * 予約はこのLP専用のカレンダー（`BookingCalendar.tsx`・2026-12-04 にTimeRexから
 * 置き換え）。顧客情報はシミュレーションで受け取ったものを引き継ぐので、
 * 訪問者は日時を選んで押すだけ。
 *
 * CV設計（どちらも form_submit として submissions に入る）:
 *   - シミュレーション送信 → LPForm が `clients.meta_cv_event`（fitness既定 = Lead）を発火。
 *     これは中間指標であって最終CVではない。
 *   - 予約 → 予約の LPForm が `Schedule` を発火。**これが最終CV。**
 *     form_data に date1 / time1 が入るので、通知メールは予約用の文面
 *     （`confirmation_meta.scheduled`）に切り替わり、枠は get_booked_slots で埋まる。
 *   広告側の最適化イベントは `Schedule` に向けること。
 *
 * 見た目は顧客の既存LPに合わせ、パープルの帯で白カードを包む形にしている。
 */

const CREAM = "#F9F8F7";
const PURPLE = "#C88DC2";
const PLUM = "#4A2F47";
const GREEN = "#39BA36";
const LINE = "#E5E7EB";
const BODY = "#5C545A";
const MINCHO = "'Shippori Mincho', 'Hiragino Mincho ProN', serif";
/** 参照元の `font-serif`（tailwind.config で上書きされた明朝スタック）。 */
const SERIF =
  '"Times New Roman", YuMincho, "Hiragino Mincho ProN", "Yu Mincho", "MS PMincho", serif';

/* ── 集客予測ロジック ───────────────────────────────────────────
   顧客指定の条件表（2026-09-01）をそのまま実装している。係数の掛け算ではなく
   素の分岐にしてあるのは、営業が数字を直接読めて、直したい行だけ直せるため。

     無料体験あり × 東京・愛知(名古屋)・大阪・福岡  → 15〜20件
     無料体験あり × 関東（東京以外）                → 10〜20件
     無料体験あり × 上記以外のエリア                → 10〜15件
     有料（無料体験なし）※エリア不問               →  5〜15件

   注意点:
   - 「名古屋」「大阪」「福岡」は市名で指定されたが、フォームの選択肢は都道府県
     なので愛知県 / 大阪府 / 福岡県として扱う。市区町村は任意の自由入力のため
     判定には使えない。
   - **有料はエリアを問わず一律**なので、「東京の有料（5〜15件）」が
     「地方の無料体験あり（10〜15件）」を下回る。無料体験の有無を最も強い要因と
     置く指定のため意図どおり。
   - ピラティスのタイプ（style）は結果に影響しない。入力は営業情報として
     予約と通知メールには引き継がれる。 */

/** 無料体験ありのとき最上位になるエリア。 */
const TOP_AREAS = new Set(["東京都", "愛知県", "大阪府", "福岡県"]);

/** 関東のうち東京以外。東京は TOP_AREAS 側で拾う。 */
const KANTO_EXCEPT_TOKYO = new Set([
  "神奈川県",
  "埼玉県",
  "千葉県",
  "茨城県",
  "栃木県",
  "群馬県",
]);

function forecast(values: Record<string, string>): { lo: number; hi: number } {
  // 有料（無料体験なし）はエリアを問わず一律。
  if (values.taiken !== "あり") return { lo: 5, hi: 15 };

  const pref = values.prefecture ?? "";
  if (TOP_AREAS.has(pref)) return { lo: 15, hi: 20 };
  if (KANTO_EXCEPT_TOKYO.has(pref)) return { lo: 10, hi: 20 };
  return { lo: 10, hi: 15 };
}

/* ── ステップインジケーター ─────────────────────────────────── */

/**
 * 参照元の STEP ドット（`#dot1〜3`）そのもの。現在のステップだけ白抜き。
 * 入力の3ステップ（タイプ → エリア → 貴社の情報）に対応し、送信後は出さない。
 */
function StepBar({ step }: { step: number }) {
  return (
    <div className="flex h-14 w-full items-center justify-center gap-1" style={{ background: CREAM }}>
      <div className="text-lg">STEP</div>
      {[1, 2, 3].map((n) => (
        <div
          key={n}
          className="grid h-7 w-7 place-content-center rounded-full border"
          style={{
            borderColor: PURPLE,
            background: n === step ? "#FFFFFF" : PURPLE,
            color: n === step ? PURPLE : "#FFFFFF",
          }}
        >
          {n}
        </div>
      ))}
    </div>
  );
}

/* ── 予約ステップ（獲得見込み + 日時選択） ───────────────────── */

export interface ConsultOption {
  value: string;
  /** ボタン上の表示（\n で改行位置を固定）。省略時は value。送信されるのは value。 */
  label?: string;
  /** 予定の件名に付ける短い札（例「分析希望」）。 */
  tag: string;
}

interface BookingGateProps {
  clientSlug: string;
  schedule: ScheduleConfig;
  consult: { heading: string; options: ConsultOption[] };
  values: Record<string, string>;
  onStep: (step: number) => void;
}

/**
 * シミュレーション送信後の画面。獲得見込みを1行で見せ、その場で
 * 無料相談の日時を選ばせる（2026-12-04・営業指定でTimeRexから置き換え）。
 * 顧客情報は送信済みのものを引き継ぐので、訪問者は日時を選んで押すだけ。
 */
function BookingGate({ clientSlug, schedule, consult, values, onStep }: BookingGateProps) {
  const [booked, setBooked] = useState<{ date: string; time: string } | null>(null);
  /** 当日のご相談内容。初期値は先頭（「まずは分析結果を知りたい」）。 */
  const [stance, setStance] = useState<ConsultOption>(consult.options[0]);
  const hostRef = useRef<HTMLDivElement>(null);

  /* 送信ボタンはフォーム下端にあるため、差し替え直後は見込み件数が画面外に
     なりうる。上端まで自動で送る。 */
  useEffect(() => {
    onStep(2);
    hostRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [onStep]);

  const { lo, hi } = forecast(values);

  /* 予約完了 = 最終CV。Meta の Schedule は予約の LPForm が発火済み
     （BookingCalendar.tsx）なので、ここでは GA4 だけ送る。 */
  const handleBooked = (date: string, time: string) => {
    const gtag = (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag;
    if (typeof gtag === "function") gtag("event", "booking_complete", { method: "lp_calendar" });
    setBooked({ date, time });
    onStep(3);
    hostRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (booked) {
    return (
      <div ref={hostRef} className="scroll-mt-6">
        <Result
          lo={lo}
          hi={hi}
          values={{ ...values, stance: stance.value }}
          when={formatSlot(booked.date, booked.time, schedule.slotMinutes)}
        />
      </div>
    );
  }

  return (
    <div ref={hostRef} className="flex scroll-mt-6 flex-col gap-5 py-6">
      <div className="rounded-2xl px-4 py-6 text-center" style={{ background: PLUM }}>
        <p className="text-[11px] tracking-[0.2em]" style={{ color: "#E9D4E6" }}>
          SIMULATION RESULT
        </p>
        <p className="mt-3 text-[15px] font-bold text-white">
          月
          <span className="mx-1 text-[34px] leading-none tabular-nums">
            {lo}〜{hi}
          </span>
          件の
          <br />
          獲得見込みです！
        </p>
        <p className="mt-3 text-[12.5px] leading-[1.8]" style={{ color: "#F3E7F1" }}>
          担当者より
          <br />
          さらに詳しい分析結果をお伝えします
        </p>
      </div>

      {/* 当日のご相談内容（2択・初期は先頭）。商談に来るスタンスを担当者が事前に知るため。
          選んだ内容は予約と一緒に送られ、メールと予定の件名に出る。 */}
      <div>
        <p className="text-center text-[14px] font-bold" style={{ color: PLUM }}>
          ▼ {consult.heading}
        </p>
        <div className="mt-3 grid grid-cols-2 gap-3" role="radiogroup" aria-label={consult.heading}>
          {consult.options.map((o) => {
            const checked = stance.value === o.value;
            return (
              <button
                key={o.value}
                type="button"
                role="radio"
                aria-checked={checked}
                onClick={() => setStance(o)}
                className="flex min-h-[64px] items-center justify-center rounded-xl border px-3 py-3 text-center text-[13px] leading-[1.5] font-bold whitespace-pre-line shadow"
                style={
                  checked
                    ? { background: PURPLE, borderColor: PURPLE, color: "#FFFFFF" }
                    : { background: "#FFFFFF", borderColor: LINE, color: PLUM }
                }
              >
                {o.label ?? o.value}
              </button>
            );
          })}
        </div>
      </div>

      <p className="text-center text-[14px] font-bold" style={{ color: PLUM }}>
        ▼ ご希望の日時を選択してください
      </p>

      <BookingCalendar
        clientSlug={clientSlug}
        schedule={schedule}
        values={{ ...values, forecast: `月${lo}〜${hi}件`, stance: stance.value, stance_tag: stance.tag }}
        accent={PURPLE}
        cta={GREEN}
        onBooked={handleBooked}
      />
    </div>
  );
}

/* ── 予約完了 ───────────────────────────────────────────────── */

function Result({
  lo,
  hi,
  values,
  when,
}: {
  lo: number;
  hi: number;
  values: Record<string, string>;
  when: string;
}) {
  const recap: [string, string][] = [
    ["ご予約日時", when],
    ["ご相談内容", values.stance ?? "—"],
    ["企業名", values.company ?? "—"],
    ["お名前", values.name ? `${values.name} 様` : "—"],
    ["獲得見込み", `月${lo}〜${hi}件`],
  ];

  return (
    <div className="flex flex-col gap-4 py-6 text-center">
      <span
        className="mx-auto flex h-14 w-14 items-center justify-center rounded-full text-[26px] text-white"
        style={{ background: GREEN }}
      >
        ✓
      </span>
      <p className="text-[18px] font-bold" style={{ color: PLUM }}>
        ご予約が完了しました
      </p>
      <p className="text-[13px] leading-[1.9]" style={{ color: BODY }}>
        当日はシミュレーション結果をもとに、
        <br />
        さらに詳しい分析結果をお伝えします。
        <br />
        Google Meet のURLを記載したメールを
        <br />
        お送りしましたのでご確認ください。
      </p>
      <dl
        className="flex flex-col gap-2 rounded-2xl bg-white px-4 py-4 text-left"
        style={{ border: `1px solid ${LINE}` }}
      >
        {recap.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3 text-[12.5px]">
            <dt className="shrink-0" style={{ color: "#9A9398" }}>
              {k}
            </dt>
            <dd className="text-right font-bold" style={{ color: PLUM }}>
              {v}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* ── セクション全体 ─────────────────────────────────────────── */

export interface StyleOption {
  value: string;
  image: string;
}

export interface SimulationSectionProps {
  clientSlug: string;
  heading: string;
  lead: string;
  /** STEP1「ピラティスのタイプは？」の選択肢（イラスト付き）。 */
  styles: StyleOption[];
  prefectures: string[];
  /** STEP3 の入力欄。ここだけ LPForm が描画・送信する。 */
  contactFields: LPFormField[];
  submitLabel: string;
  errorMessage: string;
  /** カードを包む帯の煽り（例「カンタン」+「30秒!!」）。 */
  band: { small: string; big: string };
  /** 送信後の予約カレンダーの営業時間など。 */
  schedule: ScheduleConfig;
  /** 予約カレンダーの上の「当日のご相談内容」2択。 */
  consult: { heading: string; options: ConsultOption[] };
}

function nl(text: string): ReactNode {
  const parts = text.split("\n");
  return parts.map((p, i) => (
    <span key={i}>
      {p}
      {i < parts.length - 1 && <br />}
    </span>
  ));
}

/** 参照元の入力欄（`border-black/20 rounded-xl mt-2 p-4`）。 */
const FIELD = "mt-2 w-full rounded-xl border border-black/20 bg-white p-4";

/** 参照元の `.must-icon::before`。 */
function MustIcon() {
  return (
    <span
      className="mr-[0.4rem] inline-block px-[0.8rem] py-[0.1rem] align-text-top text-[0.7rem] text-white"
      style={{ background: "#ED647D" }}
    >
      必須
    </span>
  );
}

/** 参照元の slick（speed 500・adaptiveHeight）と同じ見え方の横スライド。 */
function Slider({ index, children }: { index: number; children: ReactNode[] }) {
  const slides = useRef<(HTMLDivElement | null)[]>([]);
  const [height, setHeight] = useState<number>();

  useEffect(() => {
    const el = slides.current[index];
    if (!el) return;
    const ro = new ResizeObserver(() => setHeight(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, [index]);

  return (
    <div className="overflow-x-clip transition-[height] duration-500" style={{ height }}>
      <div
        className="flex items-start transition-transform duration-500"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {children.map((child, i) => (
          <div
            key={i}
            ref={(el) => {
              slides.current[i] = el;
            }}
            className="w-full shrink-0"
            aria-hidden={i !== index}
            inert={i !== index}
          >
            {child}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * 集客シミュレーションのフォーム一式。
 *
 * 入力部分は参照元（pilates.commitad.com/lp/simulation/）と完全一致させている
 * （2026-12-04）。1問ずつ横にスライドする3ステップで、各ステップの必須項目が
 * 埋まるまで「次へ進む」は灰色で押せない。参照元との意図的な差は2点だけ:
 *   - 「無料体験の有無」は参照元の自由入力ではなく あり／なし の2択。
 *     `forecast()` がこの値で件数を出し分けるため。
 *   - 送信後は参照元の thanks.php ではなく、その場で獲得見込み → 日時予約。
 *
 * 送信は STEP3 の LPForm が行う（送信先固定のため）。STEP1・2 の回答は
 * `initialValues` で LPForm に渡し、連絡先と一緒に送られる。LPForm は STEP3 の
 * 4項目しか描画しないが、`values` には初期値も入っているのでそのまま届く。
 */
export default function SimulationSection({
  clientSlug,
  heading,
  lead,
  styles,
  prefectures,
  contactFields,
  submitLabel,
  errorMessage,
  band,
  schedule,
  consult,
}: SimulationSectionProps) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({ style: "", prefecture: "", city: "", taiken: "" });
  /** STEP3 の入力が全部埋まっているか。LPForm は値を外に出さないので DOM から見る。 */
  const [contactFilled, setContactFilled] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const contactRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const [backWidth, setBackWidth] = useState(0);

  const set = (name: keyof typeof answers, value: string) =>
    setAnswers((a) => ({ ...a, [name]: value }));

  const canNext = [
    !!answers.style,
    !!answers.prefecture && !!answers.taiken,
    contactFilled,
  ][index];

  /* 参照元は解答が揃うたび・スライドが変わるたびにページ最下部へ送り、
     次へボタンを画面に入れる。送信後は予測カードへのスクロールに任せる。 */
  const scrollToBottom = () => window.scroll({ top: document.body.scrollHeight, left: 0 });
  useEffect(() => {
    if (submitted) return;
    if (index > 0 || canNext) scrollToBottom();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, canNext]);

  const checkContact = () => {
    const inputs = contactRef.current?.querySelectorAll("input");
    setContactFilled(!!inputs && [...inputs].every((i) => i.value.trim() !== ""));
  };

  useEffect(() => {
    if (backRef.current) setBackWidth(backRef.current.offsetWidth);
  }, [index]);

  /* STEP1・2 の回答が変わったら LPForm を作り直して初期値を入れ直す。 */
  const answersKey = JSON.stringify(answers);
  const [reachedContact, setReachedContact] = useState(false);
  useEffect(() => {
    if (index === 2) setReachedContact(true);
  }, [index]);
  useEffect(() => setContactFilled(false), [answersKey]);

  const back = (
    <button type="button" onClick={() => setIndex((i) => i - 1)} className="shrink-0">
      ＜ 戻る
    </button>
  );

  return (
    <>
      <style>{`
/* 参照元の .slide-next / .btn-active。STEP3 は LPForm の送信ボタンに同じものを当てる。 */
.pl-next, .pl-contact > div > button { position: relative; overflow: hidden; }
.pl-next::after, .pl-contact > div > button::after {
  content: ""; position: absolute; top: 50%; right: 11px; display: block;
  width: 8px; height: 8px; border-top: 1px solid #fff; border-right: 1px solid #fff;
  transform: translateY(-50%) rotate(45deg);
}
.pl-next.is-active::before, .pl-contact.is-filled > div > button::before {
  display: block; position: absolute; z-index: 2; left: -30%; top: -50%; content: "";
  width: 50px; height: 200px; transform: rotate(30deg);
  background-image: linear-gradient(to left, rgba(255,255,255,0) 0%, white 50%, rgba(255,255,255,0) 100%);
  animation: plActiveButton 3s infinite linear;
}
@keyframes plActiveButton { 0% { left: -30%; } 20% { left: 100%; } 100% { left: 100%; } }
`}</style>

      {/* 見出し・リード・帯は参照元と完全一致させている（2026-12-04）。
          参照元: text-xl font-serif + 下に黒の細罫（w-28・-bottom-5）、リードは leading-relaxed。
          親の `space-y-14` が3要素の間隔を作る。 */}
      <h2 className="relative text-center text-xl" style={{ fontFamily: SERIF }}>
        {heading}
        <span
          className="absolute -bottom-5 left-1/2 block h-px w-28 -translate-x-1/2 bg-black"
          aria-hidden
        />
      </h2>
      <p className="text-center leading-relaxed">{nl(lead)}</p>

      {/* パープルの帯で白カードを包む（参照元の `bg-secondary` + 白カード） */}
      <div className="overflow-hidden rounded-xl p-2 pt-0" style={{ background: PURPLE }}>
        <div className="my-4 text-center text-lg tracking-widest text-white">
          {band.small}
          <span className="text-xl">{band.big}</span>
        </div>
        <div className="overflow-hidden rounded-xl bg-white">
          {!submitted && <StepBar step={index + 1} />}

          <div className="py-5">
            <Slider index={index}>
              {[
                /* STEP1 */
                <div key="style" className="min-h-[420px] space-y-5 px-[5%] text-center">
                  <div>ピラティスのタイプは？</div>
                  <div className="grid grid-cols-2 gap-4">
                    {styles.map((o) => {
                      const checked = answers.style === o.value;
                      return (
                        <label
                          key={o.value}
                          className="block cursor-pointer space-y-2 rounded-xl border px-2 py-4 text-sm shadow"
                          style={checked ? { background: PURPLE, color: "#FFFFFF" } : undefined}
                        >
                          <input
                            className="hidden"
                            type="radio"
                            name="style"
                            value={o.value}
                            checked={checked}
                            onChange={() => set("style", o.value)}
                          />
                          <div className="h-16 w-full">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img className="h-full w-full object-contain" src={o.image} alt="" />
                          </div>
                          <div>{o.value}</div>
                        </label>
                      );
                    })}
                  </div>
                </div>,

                /* STEP2 */
                <div key="area" className="min-h-[420px] space-y-5 px-[5%]">
                  <div className="text-center">店舗のエリアは？</div>
                  <div className="space-y-5 text-left">
                    <label className="block">
                      <MustIcon />
                      都道府県
                      <select
                        className={`${FIELD} appearance-none`}
                        value={answers.prefecture}
                        onChange={(e) => set("prefecture", e.target.value)}
                      >
                        <option value="">---</option>
                        {prefectures.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block">
                      市区町村
                      <input
                        type="text"
                        className={FIELD}
                        value={answers.city}
                        onChange={(e) => set("city", e.target.value)}
                      />
                    </label>
                    <div>
                      <MustIcon />
                      無料体験の有無
                      <div className="mt-2 grid grid-cols-2 gap-4">
                        {["あり", "なし"].map((v) => {
                          const checked = answers.taiken === v;
                          return (
                            <button
                              key={v}
                              type="button"
                              onClick={() => set("taiken", v)}
                              className="rounded-xl border border-black/20 p-4 text-center"
                              style={
                                checked
                                  ? { background: PURPLE, borderColor: PURPLE, color: "#FFFFFF" }
                                  : { background: "#FFFFFF" }
                              }
                            >
                              {v}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>,

                /* STEP3: 送信は LPForm。見た目は外側から参照元に合わせる
                   （ラベル16px・必須バッジを前に・入力欄 p-4 rounded-xl border-black/20）。 */
                <div key="contact" className="min-h-[420px] space-y-5 px-[5%]">
                  {!submitted && <div className="text-center">貴社の情報</div>}
                  {reachedContact && (
                    <div
                      ref={contactRef}
                      onInput={checkContact}
                      className={`relative text-left [&>div]:!mt-0 [&>div]:!gap-5 [&_label]:!mb-2 [&_label]:!flex [&_label]:!items-center [&_label]:!text-base [&_label]:!font-normal [&_label]:!tracking-normal [&_label]:!text-black [&_.lpform-required-tag]:!order-first [&_.lpform-required-tag]:!ml-0 [&_.lpform-required-tag]:!mr-[0.4rem] [&_.lpform-required-tag]:!bg-[#ED647D] [&_.lpform-required-tag]:!px-[0.8rem] [&_.lpform-required-tag]:!py-[0.1rem] [&_.lpform-required-tag]:!text-[0.7rem] [&_.lpform-required-tag]:!text-white [&_input]:!h-auto [&_input]:!rounded-xl [&_input]:!border-black/20 [&_input]:!p-4 [&_input]:!text-base ${submitted ? "" : "pl-contact"} ${contactFilled ? "is-filled" : ""}`}
                    >
                      <LPForm
                        key={answersKey}
                        clientSlug={clientSlug}
                        accent={PURPLE}
                        fields={contactFields}
                        initialValues={answers}
                        submitLabel={submitLabel}
                        errorMessage={errorMessage}
                        submitStyle={{
                          height: 56,
                          marginTop: 12,
                          marginLeft: submitted ? 0 : backWidth + 40,
                          borderRadius: 12,
                          fontSize: 18,
                          fontWeight: 400,
                          letterSpacing: "normal",
                          background: contactFilled ? GREEN : "#D1D5DB",
                          boxShadow: contactFilled ? "3px 3px 3px rgb(0 0 0 / 20%)" : "none",
                          pointerEvents: contactFilled ? "auto" : "none",
                        }}
                        thanks={(values) => (
                          <BookingGate
                            clientSlug={clientSlug}
                            schedule={schedule}
                            consult={consult}
                            values={values}
                            onStep={() => setSubmitted(true)}
                          />
                        )}
                      />
                      {!submitted && (
                        <div className="absolute bottom-0 left-0 flex h-14 items-center">
                          {back}
                        </div>
                      )}
                    </div>
                  )}
                </div>,
              ]}
            </Slider>

            {/* STEP1・2 の送りボタン。STEP3 は LPForm の送信ボタンが同じ位置に来る。 */}
            {index < 2 && (
              <div className="relative z-20 mt-8 flex items-center gap-10 px-[5%]">
                {index > 0 && (
                  <span ref={backRef} className="shrink-0">
                    {back}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setIndex((i) => i + 1)}
                  disabled={!canNext}
                  className={`pl-next flex h-14 flex-auto items-center justify-center rounded-xl text-center text-lg text-white ${canNext ? "is-active" : "pointer-events-none"}`}
                  style={{
                    background: canNext ? GREEN : "#D1D5DB",
                    boxShadow: canNext ? "3px 3px 3px rgb(0 0 0 / 20%)" : undefined,
                  }}
                >
                  次へ進む
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
