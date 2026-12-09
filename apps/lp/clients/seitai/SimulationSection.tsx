"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import LPForm, { type LPFormField } from "@/components/LPForm";
import BookingCalendar, { formatSlot, type ScheduleConfig } from "./BookingCalendar";

/**
 * 整体集客シミュレーション導線（`pilates/SimulationSection.tsx` からの複製・2026-12-09）。
 *
 * 入力（3ステップ）→ 結果画面（デザインデータの構成）→ 同じ画面の下で日時予約 → 予約完了。
 *
 * CV設計は pilates と同じ（どちらも form_submit として submissions に入る）:
 *   - シミュレーション送信 → LPForm が `clients.meta_cv_event`（fitness既定 = Lead）を発火。中間指標。
 *   - 予約 → 予約の LPForm が `Schedule` を発火。**これが最終CV。**
 *     form_data に date1 / time1 が入るので、通知メールは予約用の文面
 *     （`confirmation_meta.scheduled`）に切り替わり、枠は get_booked_slots で埋まる。
 *
 * pilates との違い:
 *   - 獲得見込みはエリア別の計算ではなく一律（`result.forecast`）。デザインデータが
 *     「体験予約20件以上」の一文だけで、出し分けの根拠を受け取っていないため。
 *   - 結果画面はデザインデータ（seitai-sm.psd「アンケート/04」）の構成をコードで組んでいる。
 *     数値・実績表記を確認後に直せるよう、文言はすべて config の `result` にある。
 *
 * 配色はデザインデータから採色: 帯 #9ABD6B / CTA #38BA36 / 明朝見出し #65981F /
 * 若葉 #7CC842 / 青緑 #2BBB75 / マーカー #FFF57C / ミント #D6FFDD。
 */

const CREAM = "#F9F8F6";
const BAND = "#9ABD6B";
const OLIVE = "#65981F";
/** 小さい文字用。OLIVE は白地で 3.6:1 なので本文サイズには使わない。 */
const DEEP = "#3F6E12";
const LEAF = "#7CC842";
const TEAL = "#2BBB75";
const TEAL_TEXT = "#159A60";
const MARK = "#FFF57C";
const MINT = "#D6FFDD";
const GIFT_BG = "#E6FFE9";
const GREEN = "#38BA36";
const LINE = "#E5E7EB";
const INK = "#2B2B2B";
const MUTED = "#8A8F86";
const MINCHO = "'Shippori Mincho', 'Hiragino Mincho ProN', 'Yu Mincho', serif";
/** デザインの明朝見出し（フォームの見出しは pilates と同じ font-serif スタック）。 */
const SERIF =
  '"Times New Roman", YuMincho, "Hiragino Mincho ProN", "Yu Mincho", "MS PMincho", serif';

/* ── 型（config.ts から使う） ─────────────────────────────────── */

export interface StyleOption {
  value: string;
  image: string;
}

export interface ConsultOption {
  value: string;
  /** ボタン上の表示（\n で改行位置を固定）。省略時は value。送信されるのは value。 */
  label?: string;
  /** 予定の件名に付ける短い札（例「お話希望」）。 */
  tag: string;
}

export interface ResultContent {
  /** 予約・通知メールに載る獲得見込み（form_data.forecast）。 */
  forecast: string;
  headline: { small: string; big: string };
  cta1: string;
  howTitle: { before: string; em: string; after: string; line2: string };
  howLead: string;
  /** `text` の {0} {1} … を `marks` の黄色マーカー付き太字に置き換える。 */
  proof: { marks: string[]; text: string };
  meetingTitle: string;
  meeting: { minutes: string; title: string; text: string }[];
  gift: {
    ribbon: { before: string; em: string; after: string };
    lead: string;
    title: string;
    free: string;
    after: string;
    image: { src: string; aspect: string };
    items: string[];
  };
  closing: string;
  facts: { label: string; value: string }[];
  cta2: string;
  illust: { src: string; aspect: string };
}

/* ── 小物 ────────────────────────────────────────────────────── */

function nl(text: string): ReactNode {
  const parts = text.split("\n");
  return parts.map((p, i) => (
    <Fragment key={i}>
      {p}
      {i < parts.length - 1 && <br />}
    </Fragment>
  ));
}

/** 黄色マーカー（デザインの「長方形 25」）。文字の下 45% に敷く。 */
const marker = { background: `linear-gradient(transparent 55%, ${MARK} 55%)` };

/** 結果画面の CTA（デザインの btn：緑のグラデーション＋上端のハイライト）。 */
function PillButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="sz-pill relative flex h-[63px] w-full items-center justify-center overflow-hidden rounded-full text-[16px] font-bold tracking-[0.1em] text-white"
      style={{
        background: `linear-gradient(180deg, #A1DFA0 0%, ${GREEN} 14%, ${GREEN} 82%, #2E9F2B 100%)`,
        boxShadow: "0 4px 8px rgb(0 0 0 / 18%)",
        fontFamily: "'Noto Sans JP', sans-serif",
      }}
    >
      {children}
    </button>
  );
}

/** 全幅の点線（デザインの dotted-lavender-line）。 */
function DottedRule() {
  return <div aria-hidden className="h-0 w-full border-t-2 border-dotted" style={{ borderColor: OLIVE }} />;
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden fill="none" stroke="#FFFFFF" strokeWidth="2.4">
      <circle cx="12" cy="12" r="9.5" />
      <path d="M12 6.5V12h4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ── ステップインジケーター ─────────────────────────────────── */

function StepBar({ step }: { step: number }) {
  return (
    <div className="flex h-14 w-full items-center justify-center gap-1" style={{ background: CREAM }}>
      <div className="text-lg">STEP</div>
      {[1, 2, 3].map((n) => (
        <div
          key={n}
          className="grid h-7 w-7 place-content-center rounded-full border"
          style={{
            borderColor: BAND,
            background: n === step ? "#FFFFFF" : BAND,
            color: n === step ? BAND : "#FFFFFF",
          }}
        >
          {n}
        </div>
      ))}
    </div>
  );
}

/* ── 結果画面（デザインデータ「アンケート/04」） ─────────────── */

function ResultPanel({ r, onCta }: { r: ResultContent; onCta: () => void }) {
  const proofParts = r.proof.text.split(/(\{\d+\})/);

  return (
    <div className="flex flex-col items-center text-center" style={{ color: INK }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={r.illust.src} alt="" className="w-[184px]" style={{ aspectRatio: r.illust.aspect }} />

      <p className="mt-4 leading-[1.35]" style={{ fontFamily: MINCHO, color: OLIVE }}>
        <span className="block text-[18px] font-medium tracking-[0.06em]">{r.headline.small}</span>
        <span className="block text-[28px] font-semibold tracking-[0.1em]">{r.headline.big}</span>
      </p>

      <div className="mt-6 w-full px-[3%]">
        <PillButton onClick={onCta}>{r.cta1}</PillButton>
      </div>

      {/* この「20件以上」を、あなたの店舗でどう実現する？（左右に斜めの点線） */}
      <div className="relative mt-7 w-full px-5">
        <span aria-hidden className="sz-slash absolute left-[6px] top-0 h-full" />
        <span aria-hidden className="sz-slash sz-slash-r absolute right-[6px] top-0 h-full" />
        <p className="font-semibold leading-[1.55] tracking-[0.06em]" style={{ fontFamily: MINCHO, color: OLIVE }}>
          <span className="text-[18px]">{r.howTitle.before}</span>
          <span className="text-[24px]">{r.howTitle.em}</span>
          <span className="text-[18px]">{r.howTitle.after}</span>
          <br />
          <span className="text-[17px]">{r.howTitle.line2}</span>
        </p>
      </div>
      <p className="mt-4 text-[13px] leading-[1.75]">{nl(r.howLead)}</p>

      <div className="mt-6 w-[111.2%]">
        <DottedRule />
      </div>

      <p className="mt-5 text-[13px] leading-[1.85]">
        {proofParts.map((part, i) => {
          const m = part.match(/^\{(\d+)\}$/);
          if (m) {
            return (
              <strong key={i} className="font-bold" style={{ ...marker, color: TEAL_TEXT }}>
                {r.proof.marks[Number(m[1])]}
              </strong>
            );
          }
          return <Fragment key={i}>{nl(part)}</Fragment>;
        })}
      </p>

      {/* お打ち合わせは30分だけ！（方眼の地） */}
      <div className="relative mt-9 w-full">
        <div
          className="absolute left-1/2 top-0 z-10 flex h-[40px] w-[228px] -translate-x-1/2 items-center justify-center rounded-full bg-white text-[15.5px] font-bold"
          style={{ color: LEAF, border: `4px solid #ACF1B8` }}
        >
          {r.meetingTitle}
        </div>
        <div
          className="mt-[18px] px-2 pt-11 pb-4"
          style={{
            backgroundColor: MINT,
            backgroundImage:
              "linear-gradient(#BFE9C8 1px, transparent 1px), linear-gradient(90deg, #BFE9C8 1px, transparent 1px)",
            backgroundSize: "15px 15px",
          }}
        >
          <ol className="relative flex flex-col gap-4 text-left">
            <span
              aria-hidden
              className="absolute left-[23px] top-8 bottom-8 border-l-2 border-dashed"
              style={{ borderColor: LEAF }}
            />
            {r.meeting.map((m) => (
              <li key={m.minutes + m.title} className="relative flex items-start gap-2">
                <span
                  className="relative z-10 mt-1 flex h-[48px] w-[48px] shrink-0 flex-col items-center justify-center rounded-full text-[13px] font-bold leading-none text-white"
                  style={{ background: LEAF, boxShadow: `0 0 0 3px ${MINT}` }}
                >
                  <ClockIcon />
                  <span className="mt-1">{m.minutes}</span>
                </span>
                <div className="flex-1 bg-white px-2.5 py-3">
                  <p
                    className="border-l-[5px] pl-2 text-[13.5px] font-bold leading-[1.4]"
                    style={{ color: TEAL_TEXT, borderColor: TEAL }}
                  >
                    {nl(m.title)}
                  </p>
                  <p className="mt-1.5 text-[11px] leading-[1.65]">{nl(m.text)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* 資料プレゼント */}
      <div className="relative mt-8 w-full">
        <div
          className="sz-ribbon absolute left-1/2 top-0 z-10 flex h-[27px] w-[268px] -translate-x-1/2 items-center justify-center text-[11px] font-bold text-white"
          style={{ background: `linear-gradient(90deg, #72C748, #14BB85)` }}
        >
          {r.gift.ribbon.before}
          <span style={{ color: MARK }}>{r.gift.ribbon.em}</span>
          {r.gift.ribbon.after}
        </div>
        <div
          className="mt-[12px] rounded-[18px] px-3 pt-8 pb-5"
          style={{ background: GIFT_BG, border: `2px solid ${LEAF}` }}
        >
          <p className="leading-[1.6]" style={{ fontFamily: MINCHO }}>
            <span className="block text-[15px] font-semibold tracking-[0.14em]">{r.gift.lead}</span>
            <span className="mt-1 block text-[21px] font-bold tracking-[0.04em]" style={{ color: TEAL_TEXT }}>
              {r.gift.title}
              <span className="text-[17px]" style={{ color: INK }}>
                を
              </span>
            </span>
            <span className="block text-[17px] font-bold tracking-[0.08em]">
              <span className="text-[21px]" style={{ color: TEAL_TEXT }}>
                {r.gift.free}
              </span>
              {r.gift.after}
            </span>
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={r.gift.image.src}
            alt={`${r.gift.title.replace(/[「」]/g, "")}のイメージ`}
            className="mx-auto mt-2 w-[232px]"
            style={{ aspectRatio: r.gift.image.aspect }}
          />
          <ul
            className="mt-2 rounded-[14px] px-3 py-3 text-left text-[12px] leading-[1.75]"
            style={{ background: "#D8FDDC", border: `2px dotted ${TEAL}` }}
          >
            {r.gift.items.map((it) => (
              <li key={it}>✓ {it}</li>
            ))}
          </ul>
        </div>
      </div>

      <p className="mt-6 text-[13.5px] leading-[1.8]">{nl(r.closing)}</p>

      <div className="mt-5 w-[111.2%]">
        <DottedRule />
      </div>

      <dl className="mt-5 grid w-full grid-cols-[1fr_1.15fr_1fr] gap-1.5">
        {r.facts.map((f) => (
          <div key={f.label} className="overflow-hidden rounded-[3px] bg-white" style={{ border: `1px solid ${LEAF}` }}>
            <dt className="py-1.5 text-[12.5px] text-white" style={{ background: LEAF }}>
              {f.label}
            </dt>
            <dd className="py-2.5 text-[17px] font-bold leading-none" style={{ color: TEAL_TEXT }}>
              <span className="px-1" style={marker}>
                {f.value}
              </span>
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 w-full px-[3%]">
        <PillButton onClick={onCta}>{r.cta2}</PillButton>
      </div>
    </div>
  );
}

/* ── 予約ステップ（結果画面 + 日時選択） ─────────────────────── */

interface BookingGateProps {
  clientSlug: string;
  schedule: ScheduleConfig;
  consult: { heading: string; options: ConsultOption[] };
  result: ResultContent;
  values: Record<string, string>;
  onStep: (step: number) => void;
}

function BookingGate({ clientSlug, schedule, consult, result, values, onStep }: BookingGateProps) {
  const [booked, setBooked] = useState<{ date: string; time: string } | null>(null);
  const [stance, setStance] = useState<ConsultOption>(consult.options[0]);
  const hostRef = useRef<HTMLDivElement>(null);
  const bookingRef = useRef<HTMLDivElement>(null);

  /* 送信ボタンはフォーム下端にあるため、差し替え直後は結果が画面外になりうる。上端まで送る。 */
  useEffect(() => {
    onStep(2);
    hostRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [onStep]);

  /* 予約完了 = 最終CV。Meta の Schedule は予約の LPForm が発火済みなので、ここでは GA4 だけ送る。 */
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
        <Booked
          forecast={result.forecast}
          values={{ ...values, stance: stance.value }}
          when={formatSlot(booked.date, booked.time, schedule.slotMinutes)}
        />
      </div>
    );
  }

  const toBooking = () => bookingRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div ref={hostRef} className="flex scroll-mt-6 flex-col gap-5 pb-6">
      <ResultPanel r={result} onCta={toBooking} />

      <div ref={bookingRef} className="flex scroll-mt-6 flex-col gap-5 pt-4">
        {/* 当日のご相談内容（2択・初期は先頭）。選んだ内容は予約と一緒に送られ、メールと予定の件名に出る。 */}
        <div>
          <p className="text-center text-[14px] font-bold" style={{ color: DEEP }}>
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
                      ? { background: BAND, borderColor: BAND, color: "#FFFFFF" }
                      : { background: "#FFFFFF", borderColor: LINE, color: DEEP }
                  }
                >
                  {o.label ?? o.value}
                </button>
              );
            })}
          </div>
        </div>

        <p className="text-center text-[14px] font-bold" style={{ color: DEEP }}>
          ▼ ご希望の日時を選択してください
        </p>

        <BookingCalendar
          clientSlug={clientSlug}
          schedule={schedule}
          values={{ ...values, forecast: result.forecast, stance: stance.value, stance_tag: stance.tag }}
          accent={BAND}
          cta={GREEN}
          onBooked={handleBooked}
        />
      </div>
    </div>
  );
}

/* ── 予約完了 ───────────────────────────────────────────────── */

function Booked({ forecast, values, when }: { forecast: string; values: Record<string, string>; when: string }) {
  const recap: [string, string][] = [
    ["ご予約日時", when],
    ["ご相談内容", values.stance ?? "—"],
    ["企業名", values.company ?? "—"],
    ["お名前", values.name ? `${values.name} 様` : "—"],
    ["獲得見込み", forecast],
  ];

  return (
    <div className="flex flex-col gap-4 py-6 text-center">
      <span
        className="mx-auto flex h-14 w-14 items-center justify-center rounded-full text-[26px] text-white"
        style={{ background: GREEN }}
      >
        ✓
      </span>
      <p className="text-[18px] font-bold" style={{ color: DEEP }}>
        ご予約が完了しました
      </p>
      <p className="text-[13px] leading-[1.9]" style={{ color: "#4A4F46" }}>
        当日はシミュレーション結果をもとに、
        <br />
        あなたの店舗に合った集客方法をご共有します。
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
            <dt className="shrink-0" style={{ color: MUTED }}>
              {k}
            </dt>
            <dd className="text-right font-bold" style={{ color: DEEP }}>
              {v}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* ── セクション全体 ─────────────────────────────────────────── */

export interface SimulationSectionProps {
  clientSlug: string;
  heading: string;
  lead: string;
  styleQuestion: string;
  styles: StyleOption[];
  areaQuestion: string;
  prefectures: string[];
  contactFields: LPFormField[];
  submitLabel: string;
  errorMessage: string;
  band: { small: string; big: string };
  result: ResultContent;
  schedule: ScheduleConfig;
  consult: { heading: string; options: ConsultOption[] };
}

const FIELD = "mt-2 w-full rounded-xl border border-black/20 bg-white p-4";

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

/** 1問ずつ横にスライドする（pilates と同じ挙動）。 */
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
 * 3ステップ（整体のタイプ → 店舗のエリア → 貴社の情報）。各ステップの必須項目が
 * 埋まるまで「次へ進む」は灰色で押せない。送信は STEP3 の LPForm が行う（送信先固定）。
 * STEP1・2 の回答は `initialValues` で LPForm に渡し、連絡先と一緒に送られる。
 */
export default function SimulationSection({
  clientSlug,
  heading,
  lead,
  styleQuestion,
  styles,
  areaQuestion,
  prefectures,
  contactFields,
  submitLabel,
  errorMessage,
  band,
  result,
  schedule,
  consult,
}: SimulationSectionProps) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({ style: "", prefecture: "", city: "", taiken: "", last_month: "" });
  const [contactFilled, setContactFilled] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const contactRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const [backWidth, setBackWidth] = useState(0);

  const set = (name: keyof typeof answers, value: string) => setAnswers((a) => ({ ...a, [name]: value }));

  const canNext = [!!answers.style, !!answers.prefecture && !!answers.taiken, contactFilled][index];

  /* 解答が揃うたび・スライドが変わるたびにページ最下部へ送り、次へボタンを画面に入れる。 */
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
.sz-next, .sz-contact > div > button { position: relative; overflow: hidden; }
.sz-next::after, .sz-contact > div > button::after {
  content: ""; position: absolute; top: 50%; right: 11px; display: block;
  width: 8px; height: 8px; border-top: 1px solid #fff; border-right: 1px solid #fff;
  transform: translateY(-50%) rotate(45deg);
}
.sz-next.is-active::before, .sz-contact.is-filled > div > button::before, .sz-pill::before {
  display: block; position: absolute; z-index: 2; left: -30%; top: -50%; content: "";
  width: 50px; height: 200px; transform: rotate(30deg);
  background-image: linear-gradient(to left, rgba(255,255,255,0) 0%, rgba(255,255,255,.7) 50%, rgba(255,255,255,0) 100%);
  animation: szActiveButton 3s infinite linear;
}
@keyframes szActiveButton { 0% { left: -30%; } 20% { left: 100%; } 100% { left: 100%; } }
.sz-slash { width: 0; border-left: 2px dotted ${OLIVE}; transform: rotate(-22deg); }
.sz-slash-r { transform: rotate(22deg); }
.sz-ribbon { clip-path: polygon(0 0, 100% 0, 96% 50%, 100% 100%, 0 100%, 4% 50%); }
`}</style>

      {/* 見出し・リード（デザイン: 明朝の2行見出し＋紺の短い罫） */}
      <h2 className="relative text-center text-[23px] leading-[1.25] tracking-[0.12em]" style={{ fontFamily: SERIF, color: INK }}>
        {nl(heading)}
        <span
          aria-hidden
          className="absolute -bottom-4 left-1/2 block h-[2px] w-[38px] -translate-x-1/2"
          style={{ background: "#1E2766" }}
        />
      </h2>
      <p className="text-center text-[13.5px] leading-[2] tracking-[0.04em]" style={{ color: INK }}>
        {nl(lead)}
      </p>

      {/* 緑の帯で白カードを包む */}
      <div className="overflow-hidden rounded-xl p-[6px] pt-0" style={{ background: BAND }}>
        <div className="my-[14px] text-center text-[18px] tracking-[0.14em] text-white" style={{ fontFamily: SERIF }}>
          {band.small}
          <span className="text-[19px]">{band.big}</span>
        </div>
        <div className="overflow-hidden rounded-xl bg-white">
          {!submitted && <StepBar step={index + 1} />}

          <div className="py-5">
            <Slider index={index}>
              {[
                /* STEP1 */
                <div key="style" className="min-h-[420px] space-y-5 px-[5%] text-center">
                  <div>{styleQuestion}</div>
                  <div className="grid grid-cols-2 gap-3">
                    {styles.map((o) => {
                      const checked = answers.style === o.value;
                      return (
                        <label
                          key={o.value}
                          className="block cursor-pointer space-y-2 rounded-xl border px-2 py-3 text-sm shadow"
                          style={checked ? { background: BAND, color: "#FFFFFF" } : undefined}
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
                  <div className="text-center">{areaQuestion}</div>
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
                                  ? { background: BAND, borderColor: BAND, color: "#FFFFFF" }
                                  : { background: "#FFFFFF" }
                              }
                            >
                              {v}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    {/* デザインでは必須バッジなし＝任意。件数を想定して数字キーボードを出す。 */}
                    <label className="block">
                      前月の体験予約数
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="例）10件"
                        className={FIELD}
                        value={answers.last_month}
                        onChange={(e) => set("last_month", e.target.value)}
                      />
                    </label>
                  </div>
                </div>,

                /* STEP3: 送信は LPForm。見た目は外側から合わせる。 */
                <div key="contact" className="min-h-[420px] space-y-5 px-[5%]">
                  {!submitted && <div className="text-center">貴社の情報</div>}
                  {reachedContact && (
                    <div
                      ref={contactRef}
                      onInput={checkContact}
                      className={`relative text-left [&>div]:!mt-0 [&>div]:!gap-5 [&_label]:!mb-2 [&_label]:!flex [&_label]:!items-center [&_label]:!text-base [&_label]:!font-normal [&_label]:!tracking-normal [&_label]:!text-black [&_.lpform-required-tag]:!order-first [&_.lpform-required-tag]:!ml-0 [&_.lpform-required-tag]:!mr-[0.4rem] [&_.lpform-required-tag]:!bg-[#ED647D] [&_.lpform-required-tag]:!px-[0.8rem] [&_.lpform-required-tag]:!py-[0.1rem] [&_.lpform-required-tag]:!text-[0.7rem] [&_.lpform-required-tag]:!text-white [&_input]:!h-auto [&_input]:!rounded-xl [&_input]:!border-black/20 [&_input]:!p-4 [&_input]:!text-base ${submitted ? "" : "sz-contact"} ${contactFilled ? "is-filled" : ""}`}
                    >
                      <LPForm
                        key={answersKey}
                        clientSlug={clientSlug}
                        accent={BAND}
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
                            result={result}
                            values={values}
                            onStep={() => setSubmitted(true)}
                          />
                        )}
                      />
                      {!submitted && (
                        <div className="absolute bottom-0 left-0 flex h-14 items-center">{back}</div>
                      )}
                    </div>
                  )}
                </div>,
              ]}
            </Slider>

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
                  className={`sz-next flex h-14 flex-auto items-center justify-center rounded-xl text-center text-lg text-white ${canNext ? "is-active" : "pointer-events-none"}`}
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
