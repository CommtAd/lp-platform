"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import LPForm, { type LPFormField } from "@/components/LPForm";

/**
 * 集客シミュレーション導線。
 *
 * 入力 → 集客予測を表示（同じ画面の下にTimeRex）→ 予約完了、の3ステップ。
 *
 * 2026-09-02に「結果は予約完了まで出さない」ゲート方式から変更した（顧客指定）。
 * 先に数字を見せて信頼を作り、その根拠を聞くために予約してもらう組み立て。
 * ゲートに戻す場合は `BookingGate` の未予約分岐から `<ForecastCard>` を外すだけでよい。
 *
 * CV設計:
 *   - フォーム送信 → LPForm が `clients.meta_cv_event`（fitness既定 = Lead）を発火。
 *     これは中間指標であって最終CVではない。
 *   - 予約完了 → ここで `Schedule` を発火。**これが最終CV。**
 *   広告側の最適化イベントは `Schedule` に向けること。
 *
 * 見た目は顧客の既存LPに合わせ、パープルの帯で白カードを包む形にしている。
 */

const TIMEREX_URL = "https://timerex.net/s/ru-sk/74f10a86";
const TIMEREX_EMBED_SRC = "https://asset.timerex.net/js/embed.js";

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
     TimeRex と通知メールには引き継がれる。 */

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

/* ── 集客予測カード ─────────────────────────────────────────── */

/**
 * 予測件数の表示。フォーム送信直後（STEP2）と予約完了後（STEP3）の両方で
 * 出すため、同一の見た目になるよう切り出している。
 */
function ForecastCard({ lo, hi }: { lo: number; hi: number }) {
  return (
    <div
      className="rounded-2xl px-4 py-6 text-center"
      style={{ background: `linear-gradient(160deg, ${PLUM} 0%, #33203180 100%), ${PLUM}` }}
    >
      <p className="text-[10.5px] font-bold tracking-[0.22em] text-white/75">SIMULATION RESULT</p>
      {/* 数字は白プレート＋深いプラムで置く。ブランドパープル #C88DC2 は
          白地で 2.6:1 しか出ないため、一番見せたい桁が一番弱い要素になってしまう。 */}
      <div className="mt-3.5 rounded-xl bg-white px-3.5 py-5">
        <p className="text-[12.5px]" style={{ color: BODY }}>
          貴社店舗の場合
        </p>
        <p
          className="mt-1.5 text-[24px] leading-[1.25] font-semibold tabular-nums"
          style={{ fontFamily: MINCHO, color: PLUM }}
        >
          毎月 約<span className="text-[46px]">{lo}</span>〜
          <span className="text-[46px]">{hi}</span>
          <span className="text-[20px]">件</span>
        </p>
        <p className="mt-1 text-[14px] font-bold" style={{ color: PLUM }}>
          新規体験予約の獲得が見込めます
        </p>
      </div>
      <p className="mt-3.5 text-[10px] leading-[1.7] text-white/70">
        ※過去の運用実績等をもとにした参考値であり、成果を保証するものではありません。
      </p>
    </div>
  );
}

/* ── 予約ステップ（結果表示 + TimeRex） ─────────────────────── */

interface BookingGateProps {
  values: Record<string, string>;
  onStep: (step: number) => void;
}

function BookingGate({ values, onStep }: BookingGateProps) {
  const [booked, setBooked] = useState(false);
  const hostRef = useRef<HTMLDivElement>(null);
  /** 予測直下のCTAからスクロールで送る先。 */
  const bookingRef = useRef<HTMLParagraphElement>(null);
  const bootedRef = useRef(false);

  /* 送信ボタンはフォーム下端にあるため、差し替え直後は肝心の数字が画面外に
     なりうる。予測まで自動で送る。 */
  useEffect(() => {
    onStep(2);
    hostRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [onStep]);

  /* 予約完了 = 最終CV。ここでしか Schedule を発火させない。 */
  const handleBookingComplete = () => {
    const fbq = (window as unknown as { fbq?: (...a: unknown[]) => void }).fbq;
    if (typeof fbq === "function") fbq("track", "Schedule");
    const gtag = (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag;
    if (typeof gtag === "function") gtag("event", "booking_complete", { method: "timerex" });
    setBooked(true);
    onStep(3);
    hostRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useEffect(() => {
    if (booked || bootedRef.current) return;

    type TimerexOptions = {
      guest_company?: string;
      guest_name?: string;
      guest_email?: string;
      url_params?: Record<string, string>;
      onBookingComplete?: () => void;
    };
    type WithTimerex = { TimerexCalendar?: (o: TimerexOptions) => void };

    const call = () => {
      /* call() は下の load リスナーとしても登録される。StrictMode の二重実行で
         リスナーが2本張られるため、ここで弾かないと TimerexCalendar() が2回走り
         カレンダーが2つ描画される（開発時に実測）。 */
      if (bootedRef.current) return true;
      const fn = (window as unknown as WithTimerex).TimerexCalendar;
      if (typeof fn !== "function") return false;
      bootedRef.current = true;
      fn({
        /* 標準の質問項目に自動転記（全プランで利用可）。二重入力による離脱を防ぐ。
           カスタム項目（電話番号など）への転記はプレミアム限定なので url_params で送る。 */
        guest_company: values.company ?? "",
        guest_name: values.name ?? "",
        guest_email: values.email ?? "",
        /* 値は生のまま渡す。embed.js 側でURLエンコードされるため、ここで
           encodeURIComponent すると二重エンコードになり、予約レコードに
           "%E6%B8%8B%E8%B0%B7%E5%8C%BA" のような文字列が入る（実測で確認）。 */
        url_params: {
          style: values.style ?? "",
          pref: values.prefecture ?? "",
          city: values.city ?? "",
          taiken: values.taiken ?? "",
          tel: values.tel ?? "",
        },
        onBookingComplete: handleBookingComplete,
      });
      return true;
    };

    if (call()) return;

    const existing = document.getElementById("timerex_embed");
    if (existing) {
      existing.addEventListener("load", call, { once: true });
      return;
    }
    const s = document.createElement("script");
    s.id = "timerex_embed";
    s.src = TIMEREX_EMBED_SRC;
    s.addEventListener("load", call, { once: true });
    document.head.appendChild(s);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [booked]);

  const { lo, hi } = forecast(values);

  if (booked) return <Result lo={lo} hi={hi} values={values} />;

  return (
    <div ref={hostRef} className="flex flex-col gap-5 py-6">
      <span
        className="mx-auto flex h-14 w-14 items-center justify-center rounded-full text-[26px] text-white"
        style={{ background: GREEN }}
      >
        ✓
      </span>
      <p className="text-center text-[17px] font-bold" style={{ color: GREEN }}>
        シミュレーション完了！
      </p>
      <h3
        className="text-center text-[19px] leading-[1.55] font-semibold"
        style={{ fontFamily: MINCHO, color: PLUM }}
      >
        あなたの店舗の
        <br />
        「集客予測」が算出されました。
      </h3>

      <ForecastCard lo={lo} hi={hi} />

      {/* 件数を見た直後に動ける人向けの近道。下の訴求ブロックを読まなくても
          カレンダーへ飛べるようにしている。このLPに遷移先の別ページは無いので
          リンクではなくスクロールで送る（ボタンは1画面に2つ出るが、上は近道、
          下はカレンダー本体という役割分担）。 */}
      <button
        type="button"
        onClick={() =>
          bookingRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
        }
        className="flex h-14 w-full items-center justify-center gap-1.5 rounded-xl text-[16px] font-bold text-white"
        style={{
          background: GREEN,
          boxShadow: `0 8px 20px ${GREEN}59`,
          letterSpacing: "0.04em",
        }}
      >
        勝ちパターンを聞く
        <span aria-hidden>↓</span>
      </button>

      {/* 数字を見せたうえで予約に進ませるブロック。予約の動機は「ロック解除」ではなく
          「この件数をどう取るかの具体策」。文言は営業判断で確定（2026-09-02）。

          ✓リストの見た目は STEP1 の `.lpform-note-items`（LPForm の note）と
          意図的に揃えている。片方だけ直すと同じLP内で作りが割れるので、
          見た目を変えるときは両方あわせて直すこと。

          ここで挙げた4項目も `forecast()` の出力とは無関係で、無料相談で人が
          共有する約束。LP側に実装は無い（config.ts の contactNote と同じ扱い）。 */}
      <div
        className="rounded-2xl px-4 py-5 text-center"
        style={{ border: `1px solid ${PURPLE}`, background: "#FAF4F9" }}
      >
        <p
          className="text-[16px] leading-[1.5] font-semibold"
          style={{ fontFamily: MINCHO, color: PLUM }}
        >
          この件数、あなたの店舗では
          <br />
          どうやって獲得する？
        </p>
        <p className="mt-2.5 text-[11.5px] leading-[1.85]" style={{ color: BODY }}>
          この数字を目指すためには、広告だけでなく、
          <br />
          クリエイティブ・予約導線・特典設計まで含めた集客設計が重要です！
        </p>

        <p className="mt-3.5 text-[12.5px] font-bold" style={{ color: PLUM }}>
          【このページ限定】
        </p>
        <p className="mt-1 text-[11.5px] leading-[1.85]" style={{ color: BODY }}>
          下記より日程をご予約いただいた方には、
          <br />
          シミュレーション結果をもとに、
        </p>

        {/* 淡いピンク地に直接置くとコントラストが足らないので白プレートに載せる。 */}
        <ul className="mt-2.5 flex flex-col gap-1.5 rounded-xl bg-white px-2.5 py-3 text-left">
          {[
            "成果につながりやすい広告クリエイティブ",
            "来店率を高める広告・予約導線",
            "入会率を高めるキャンペーン・特典",
            "あなたの店舗で優先すべき改善ポイント",
          ].map((item) => (
            <li
              key={item}
              className="flex gap-1 text-[11.5px] leading-[1.6] font-bold"
              style={{ color: PLUM }}
            >
              <span aria-hidden className="shrink-0" style={{ color: PURPLE }}>
                ✓
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <p className="mt-2.5 text-[12.5px] font-bold" style={{ color: PLUM }}>
          まで具体的にご共有します！
        </p>
      </div>

      {/* scroll-mt-6: CTAからのスクロール時に上端へ張り付かないよう余白を持たせる
          （下書きプレビューの帯にも隠れない）。 */}
      <p
        ref={bookingRef}
        className="scroll-mt-6 text-center text-[14px] font-bold"
        style={{ color: PLUM }}
      >
        ▼ ご希望の日程を選択してください
      </p>

      {/* Begin TimeRex Widget */}
      {/* TimeRexはレイアウトを `window.innerWidth` で決める外部ウィジェットで、
          キャンバスのzoomの外側＝ブラウザ幅を見る。そのためPC幅で検収すると
          min-width:550px のPC版が出て、361pxの枠に対し190pxほどはみ出す
          （実機幅では min-width が0に落ちてモバイル版になり、ほぼ収まる）。
          **ラッパーを足して逃がす必要はない。** embed.js が `#timerex_calendar`
          自体に `overflow-x: auto` をインラインで付けるので、横スクロールは
          ウィジェット側で成立している（scrollWidth 550 / clientWidth 294 で
          右端まで到達することを実測済み）。自前のスクロールコンテナで包むと
          入れ子のスクロール領域ができてスワイプが曖昧になるだけ。
          なおこのブロックはPC幅と実機幅で見た目が一致しない。外部ウィジェットの
          都合なので、§20の改行一致の検収基準はここには適用できない。 */}
      <div id="timerex_calendar" data-url={TIMEREX_URL} style={{ minHeight: 60 }} />
      {/* End TimeRex Widget */}
    </div>
  );
}

/* ── 結果 ───────────────────────────────────────────────────── */

function Result({
  lo,
  hi,
  values,
}: {
  lo: number;
  hi: number;
  values: Record<string, string>;
}) {
  const recap: [string, string][] = [
    ["ピラティスのタイプ", values.style ?? "—"],
    ["店舗エリア", `${values.prefecture ?? ""} ${values.city ?? ""}`.trim() || "—"],
    ["無料体験", values.taiken ?? "—"],
  ];

  return (
    <div className="py-6">
      <ForecastCard lo={lo} hi={hi} />

      <div className="mt-4 rounded-2xl bg-white px-4 py-5" style={{ border: `1px solid ${LINE}` }}>
        <p
          className="text-[16px] leading-[1.5] font-semibold"
          style={{ fontFamily: MINCHO, color: PLUM }}
        >
          無料相談のご予約ありがとうございます！
        </p>
        <p className="mt-2.5 text-[13px] leading-[1.95]" style={{ color: BODY }}>
          当日はシミュレーション結果をもとに、店舗の状況に合わせた具体的な集客方法をご提案いたします。
        </p>
        <dl className="mt-4 flex flex-col gap-2 pt-3.5" style={{ borderTop: `1px solid ${LINE}` }}>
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
 *   - 送信後は参照元の thanks.php ではなく、その場で集客予測 → TimeRex 予約。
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
                          <BookingGate values={values} onStep={() => setSubmitted(true)} />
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
