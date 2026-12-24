"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  BTN,
  GOLD,
  GOLD_TEXT,
  INK,
  IVORY,
  LINE,
  MINCHO,
  MUTED,
  NAVY,
  WHITE,
  BODY,
} from "./tokens";
import {
  MAX_QUESTIONS,
  questions,
  results,
  type Next,
  type QuestionId,
  type ResultId,
} from "./config";
import { content } from "./content";

type Answer = "yes" | "no";
interface Step {
  q: QuestionId;
  a: Answer;
}

/** 予約フォーム（ReserveForm）とサンクスページ（ReservationTracker）が読む保存先。 */
export const STORAGE_KEY = "mr-diagnosis";
export const CHANGE_EVENT = "mr-diagnosis-change";

function isResult(n: Next): n is ResultId {
  return n === "A" || n === "B" || n === "C";
}

/** 回答履歴から「いま表示するもの」（次の質問 or 結果）を求める。 */
function resolve(history: Step[]): Next {
  let cur: Next = "q1";
  for (const s of history) {
    if (isResult(cur)) break;
    cur = questions[cur][s.a];
  }
  return cur;
}

function push(event: string, params: Record<string, unknown> = {}) {
  const w = window as unknown as { dataLayer?: unknown[]; fbq?: (...a: unknown[]) => void };
  (w.dataLayer ??= []).push({ event, ...params });
  return w;
}

/**
 * YES／NO スタジオ診断（指示書 6-②・7）。
 *
 * - 回答するたびに次の質問へ。答えた質問はロードマップ状に上へ積み、経路が見えるようにする。
 * - 「ひとつ前に戻る」「最初からやり直す」。結果を出したあとも回答の経路と結果は残るので、再確認できる。
 * - 結果は sessionStorage に保存し、フォーム送信時に「診断結果」として一緒に送る（ReserveForm）。
 *
 * 計測（予約完了とは別イベント）:
 *   dataLayer: { event: "diagnosis_start" }（最初の回答時）
 *              { event: "diagnosis_complete", diagnosis_result: "A"|"B"|"C", diagnosis_path }
 *   fbq:       trackCustom "DiagnosisComplete" { diagnosis_result }
 */
export default function Diagnosis() {
  const [history, setHistory] = useState<Step[]>([]);
  const started = useRef(false);
  const lastFired = useRef<string>("");
  const currentRef = useRef<HTMLDivElement>(null);
  const userActed = useRef(false);

  // 再読み込み・サンクスページからの戻りでも経路と結果を復元する。
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null");
      if (saved?.history?.length) {
        setHistory(saved.history as Step[]);
        started.current = true;
        lastFired.current = (saved.history as Step[]).map((s) => `${s.q}:${s.a}`).join(">");
      }
    } catch {
      /* 壊れた値は無視して最初から */
    }
  }, []);

  const current = resolve(history);
  const result = isResult(current) ? results[current] : null;

  // 保存・フォームへの通知・計測。
  useEffect(() => {
    const path = history.map((s) => `${s.q}:${s.a}`).join(">");
    const r = isResult(current) ? current : null;
    try {
      if (history.length) sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ history, result: r }));
      else sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      /* プライベートモード等で保存できなくても診断は動かす */
    }
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: r }));

    if (r && userActed.current && lastFired.current !== path) {
      lastFired.current = path;
      const w = push("diagnosis_complete", { diagnosis_result: r, diagnosis_path: path });
      if (typeof w.fbq === "function") w.fbq("trackCustom", "DiagnosisComplete", { diagnosis_result: r });
    }
  }, [history, current]);

  // 操作のたびに、いまの質問（または結果）が画面に入るようにする。
  useEffect(() => {
    if (!userActed.current) return;
    currentRef.current?.scrollIntoView({ behavior: "smooth", block: result ? "start" : "nearest" });
  }, [history, result]);

  const answer = (a: Answer) => {
    if (isResult(current)) return;
    userActed.current = true;
    if (!started.current) {
      started.current = true;
      push("diagnosis_start");
    }
    setHistory((h) => [...h, { q: current, a }]);
  };
  const back = () => {
    userActed.current = true;
    setHistory((h) => h.slice(0, -1));
  };
  const restart = () => {
    userActed.current = true;
    setHistory([]);
  };

  const answered = history.length;

  return (
    <section id="diagnosis" style={{ background: IVORY, padding: "48px 22px 52px", scrollMarginTop: 8 }}>
      <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: GOLD_TEXT, letterSpacing: "0.06em" }}>
        YES／NO スタジオ診断（無料）
      </p>
      <h2 style={{ margin: "8px 0 0", fontFamily: MINCHO, fontSize: 23, fontWeight: 600, lineHeight: 1.5, color: NAVY }}>
        あなたに合った
        <br />
        からだの整え方は？
      </h2>
      <p style={{ margin: "10px 0 0", fontSize: 14, lineHeight: 1.8, color: BODY }}>
        質問にYES／NOで答えてください。最大{MAX_QUESTIONS}問で結果が表示されます。
      </p>

      {/* 進行状況 */}
      <div style={{ marginTop: 22 }} aria-live="polite">
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontWeight: 700, color: NAVY }}>
          <span>{result ? "診断結果" : `質問 ${answered + 1}`}</span>
          <span style={{ color: MUTED, fontWeight: 500 }}>{result ? `${answered}問に回答` : `最大${MAX_QUESTIONS}問`}</span>
        </div>
        <div style={{ display: "flex", gap: 4, marginTop: 8 }}>
          {Array.from({ length: MAX_QUESTIONS + 1 }).map((_, i) => {
            const filled = result ? true : i < answered;
            const now = !result && i === answered;
            return (
              <span
                key={i}
                style={{
                  flex: 1,
                  height: 6,
                  background: filled ? NAVY : now ? GOLD : "#DCD7CB",
                }}
              />
            );
          })}
        </div>
      </div>

      {/* ロードマップ */}
      <ol style={{ listStyle: "none", margin: "24px 0 0", padding: 0 }}>
        {history.map((s, i) => (
          <li key={`${s.q}-${i}`} style={{ display: "flex", gap: 12 }}>
            <Rail index={i + 1} state="done" />
            <div style={{ flex: 1, paddingBottom: 16, minWidth: 0 }}>
              <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.65, color: BODY }}>{questions[s.q].text}</p>
              <span
                style={{
                  display: "inline-block",
                  marginTop: 6,
                  padding: "2px 10px",
                  fontSize: 12.5,
                  fontWeight: 700,
                  letterSpacing: "0.06em",
                  background: s.a === "yes" ? NAVY : WHITE,
                  color: s.a === "yes" ? WHITE : NAVY,
                  border: `1px solid ${NAVY}`,
                }}
              >
                {s.a === "yes" ? "YES" : "NO"}
              </span>
            </div>
          </li>
        ))}

        {/* いまの質問 */}
        {!result && !isResult(current) && (
          <li style={{ display: "flex", gap: 12 }}>
            <Rail index={answered + 1} state="now" />
            <div ref={currentRef} style={{ flex: 1, minWidth: 0, scrollMarginTop: 80, scrollMarginBottom: 120 }}>
              <div style={{ background: WHITE, border: `1px solid ${NAVY}`, padding: "18px 16px 18px" }}>
                <p style={{ margin: 0, fontFamily: MINCHO, fontSize: 15, fontWeight: 700, color: GOLD_TEXT }}>Q{answered + 1}</p>
                <p style={{ margin: "6px 0 0", fontSize: 17.5, fontWeight: 700, lineHeight: 1.6, color: INK }}>
                  {questions[current].text}
                </p>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 18 }}>
                  <button type="button" onClick={() => answer("yes")} style={answerBtn(true)}>
                    YES
                  </button>
                  <button type="button" onClick={() => answer("no")} style={answerBtn(false)}>
                    NO
                  </button>
                </div>
              </div>
              {answered > 0 && (
                <button type="button" onClick={back} style={{ ...linkBtn, marginTop: 12 }}>
                  ← ひとつ前の質問に戻る
                </button>
              )}
            </div>
          </li>
        )}

        {/* ゴール（結果） */}
        <li style={{ display: "flex", gap: 12, marginTop: result ? 0 : 8 }}>
          <Rail index={0} state={result ? "result" : "goal"} last />
          <div ref={result ? currentRef : undefined} style={{ flex: 1, minWidth: 0, scrollMarginTop: 12 }}>
            {!result ? (
              <p style={{ margin: "6px 0 0", fontSize: 14, fontWeight: 700, color: MUTED }}>診断結果</p>
            ) : (
              <ResultCard id={result.id} onBack={back} onRestart={restart} />
            )}
          </div>
        </li>
      </ol>
    </section>
  );
}

function answerBtn(primary: boolean): CSSProperties {
  return {
    height: 56,
    fontSize: 18,
    fontWeight: 700,
    letterSpacing: "0.08em",
    fontFamily: "inherit",
    cursor: "pointer",
    borderRadius: 4,
    border: `1.5px solid ${NAVY}`,
    background: primary ? NAVY : WHITE,
    color: primary ? WHITE : NAVY,
  };
}

const linkBtn: CSSProperties = {
  padding: 0,
  background: "none",
  border: "none",
  fontFamily: "inherit",
  fontSize: 14,
  fontWeight: 700,
  color: NAVY,
  textDecoration: "underline",
  textUnderlineOffset: 3,
  cursor: "pointer",
};

/** ロードマップの節点と線。 */
function Rail({ index, state, last }: { index: number; state: "done" | "now" | "goal" | "result"; last?: boolean }) {
  const node: CSSProperties =
    state === "done"
      ? { background: NAVY, color: WHITE, border: `2px solid ${NAVY}` }
      : state === "now"
        ? { background: WHITE, color: NAVY, border: `2px solid ${GOLD}` }
        : state === "result"
          ? { background: BTN, color: NAVY, border: `2px solid ${BTN}` }
          : { background: IVORY, color: MUTED, border: `2px dashed #B9B3A5` };
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0, width: 32 }}>
      <span
        style={{
          width: 32,
          height: 32,
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: MINCHO,
          fontSize: state === "goal" || state === "result" ? 12 : 15,
          fontWeight: 700,
          boxSizing: "border-box",
          ...node,
        }}
      >
        {state === "goal" || state === "result" ? "結果" : `Q${index}`}
      </span>
      {!last && (
        <span
          style={{
            width: 0,
            flex: 1,
            minHeight: 14,
            borderLeft: state === "done" ? `2px solid ${NAVY}` : `2px dashed #B9B3A5`,
            margin: "2px 0",
          }}
        />
      )}
    </div>
  );
}

function ResultCard({ id, onBack, onRestart }: { id: ResultId; onBack: () => void; onRestart: () => void }) {
  const r = results[id];
  return (
    <div style={{ background: WHITE, border: `1px solid ${NAVY}` }}>
      <div style={{ background: NAVY, color: WHITE, padding: "12px 16px" }}>
        <span style={{ fontSize: 12.5, fontWeight: 700, letterSpacing: "0.06em", color: "#D9BE7A" }}>診断結果 {r.id}</span>
        <p style={{ margin: "2px 0 0", fontSize: 15, fontWeight: 700 }}>{r.label}</p>
      </div>
      <div style={{ padding: "18px 16px 20px" }}>
        <h3 style={{ margin: 0, fontFamily: MINCHO, fontSize: 19.5, fontWeight: 700, lineHeight: 1.6, color: NAVY }}>{r.heading}</h3>
        {r.body.map((p) => (
          <p key={p} style={{ margin: "12px 0 0", fontSize: 14.5, lineHeight: 1.9, color: INK }}>
            {p}
          </p>
        ))}
        <a
          href={r.cta.href}
          data-cta={`result_${r.id}`}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            minHeight: 56,
            marginTop: 20,
            padding: "0 12px",
            borderRadius: 4,
            background: r.id === "A" ? BTN : WHITE,
            color: NAVY,
            border: `1.5px solid ${r.id === "A" ? BTN : NAVY}`,
            fontSize: 16,
            fontWeight: 700,
            textDecoration: "none",
          }}
        >
          {r.cta.label}
          <span aria-hidden>{r.cta.href === "#form" ? "→" : "↓"}</span>
        </a>
        {r.id === "A" && (
          <p style={{ margin: "8px 0 0", textAlign: "center", fontSize: 12.5, lineHeight: 1.6, color: MUTED, whiteSpace: "pre-line" }}>
            {`90分体験 1,000円（税込）\n${content.trial.detail}`}
          </p>
        )}
        {r.sub && (
          <a href={r.sub.href} style={{ ...linkBtn, display: "block", marginTop: 14, textAlign: "center" }}>
            {r.sub.label}
          </a>
        )}
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20, paddingTop: 14, borderTop: `1px solid ${LINE}` }}>
          <button type="button" onClick={onBack} style={{ ...linkBtn, fontSize: 13.5 }}>
            ← ひとつ前に戻る
          </button>
          <button type="button" onClick={onRestart} style={{ ...linkBtn, fontSize: 13.5 }}>
            最初からやり直す
          </button>
        </div>
      </div>
    </div>
  );
}
