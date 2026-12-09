"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import config from "./config";
import CtaButton from "./CtaButton";
import { Holly, Kicker } from "./Heading";
import { GiftLead, GiftPair, PriceRow, ReserveBy } from "./OfferBlocks";
import { C, FONT } from "./theme";

/**
 * 全3問のアンケート → 回答完了画面。
 *
 * - 選択肢をタップすると約0.3秒ハイライトしてから次の質問へ滑らかに切り替わる
 *   （誤タップを防ぐため、その間は二重入力を受け付けない）。
 * - 「前の質問に戻る」で戻れる。選び直した回答は上書きされる。
 * - 回答は端末内だけで使う（結果画面に「あなたが選んだこと」として出すため）。
 *   送信はしない。CVは予約ページ側で発生する。
 * - 完了画面は静かにフェードインするだけ。演出は付けない
 *   （「AI生成感が強い」との指摘を受け、ギフト開封の演出は撤去した）。
 */
export default function Survey() {
  const s = config.survey;
  const r = config.result;
  const total = s.questions.length;

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const section = useRef<HTMLElement>(null);
  const done = step >= total;

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  // 完了画面に切り替わったら、セクションの先頭へ静かに戻す。
  useEffect(() => {
    if (!done) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    section.current?.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "start",
    });
  }, [done]);

  function choose(i: number) {
    if (picked !== null) return;
    setPicked(i);
    timer.current = setTimeout(() => {
      setAnswers((prev) => {
        const next = prev.slice(0, step);
        next[step] = i;
        return next;
      });
      setPicked(null);
      setStep((v) => v + 1);
    }, 320);
  }

  function back() {
    if (picked !== null || step === 0) return;
    setStep((v) => v - 1);
  }

  const q = s.questions[Math.min(step, total - 1)];

  const card: CSSProperties = {
    position: "relative",
    background: C.white,
    border: `1px solid ${C.line}`,
    borderRadius: 10,
  };

  return (
    <section
      id="survey"
      ref={section}
      aria-label="クリスマスキャンペーン アンケート"
      style={{
        position: "relative",
        background: C.blush,
        padding: "44px 20px 52px",
        scrollMarginTop: 0,
      }}
    >
      {!done && (
        <header style={{ textAlign: "center", marginBottom: 20 }}>
          <Kicker>QUESTIONNAIRE</Kicker>
          <h2
            style={{
              margin: "10px 0 0",
              fontFamily: FONT.mincho,
              fontWeight: 600,
              fontSize: 22,
              lineHeight: 1.6,
              letterSpacing: "0.06em",
              color: C.ink,
            }}
          >
            {s.heading.map((line, i) => (
              <span key={i} style={{ display: "block" }}>
                {line}
              </span>
            ))}
          </h2>
          <p
            style={{
              margin: "8px 0 0",
              fontFamily: FONT.gothic,
              fontSize: 13,
              fontWeight: 500,
              letterSpacing: "0.04em",
              color: C.inkSoft,
            }}
          >
            {s.lead}
          </p>
        </header>
      )}

      {!done ? (
        <div style={{ ...card, padding: "18px 16px 16px" }}>
          {/* 進捗 */}
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <p
              style={{
                margin: 0,
                fontFamily: FONT.serifEn,
                fontWeight: 600,
                fontSize: 24,
                lineHeight: 1,
                color: C.blue,
                whiteSpace: "nowrap",
              }}
            >
              Q{step + 1}
              <span style={{ fontSize: 14, marginLeft: 4, color: C.inkSoft }}>
                / {total}
              </span>
            </p>
            <div
              role="progressbar"
              aria-valuemin={1}
              aria-valuemax={total}
              aria-valuenow={step + 1}
              aria-label="アンケートの進み具合"
              style={{ flex: 1, display: "flex", gap: 4 }}
            >
              {s.questions.map((_, i) => (
                <span
                  key={i}
                  style={{
                    flex: 1,
                    height: 3,
                    borderRadius: 2,
                    background: C.line,
                    overflow: "hidden",
                  }}
                >
                  <span
                    className="xs-bar"
                    style={{
                      display: "block",
                      height: "100%",
                      background: C.blueBrand,
                      transform: `scaleX(${i <= step ? 1 : 0})`,
                    }}
                  />
                </span>
              ))}
            </div>
          </div>

          {/* 質問＋選択肢（key で切り替えごとにアニメーション） */}
          <div key={step} className="xs-step">
            <h3
              style={{
                margin: "14px 0 12px",
                fontFamily: FONT.gothic,
                fontWeight: 700,
                fontSize: 16.5,
                lineHeight: 1.6,
                color: C.ink,
                letterSpacing: "0.02em",
                whiteSpace: "pre-line",
              }}
            >
              {q.question}
            </h3>
            <div style={{ display: "grid", gap: 8 }}>
              {q.options.map((opt, i) => {
                const on = picked === i || (picked === null && answers[step] === i);
                return (
                  <button
                    key={opt}
                    type="button"
                    className="xs-opt"
                    aria-pressed={on}
                    onClick={() => choose(i)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      width: "100%",
                      minHeight: 48,
                      padding: "7px 14px",
                      textAlign: "left",
                      cursor: "pointer",
                      borderRadius: 6,
                      border: `1px solid ${on ? C.blue : "#D5D5D5"}`,
                      background: on ? C.blue : C.white,
                      color: on ? C.white : C.ink,
                      fontFamily: FONT.gothic,
                      fontSize: 15,
                      fontWeight: 500,
                      lineHeight: 1.4,
                      letterSpacing: "0.02em",
                      WebkitTapHighlightColor: "transparent",
                    }}
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        flexShrink: 0,
                        width: 18,
                        height: 18,
                        borderRadius: "50%",
                        border: `1.5px solid ${on ? C.white : "#BDBDBD"}`,
                        boxShadow: on ? `inset 0 0 0 4px ${C.blue}` : "none",
                        background: on ? C.white : "transparent",
                      }}
                    />
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ position: "absolute", top: "100%", left: 0, right: 0, marginTop: 10, textAlign: "center" }}>
            {step > 0 && (
              <button
                type="button"
                onClick={back}
                style={{
                  background: "none",
                  border: 0,
                  padding: "8px 12px",
                  cursor: "pointer",
                  fontFamily: FONT.gothic,
                  fontSize: 13,
                  fontWeight: 500,
                  color: C.inkSoft,
                  textDecoration: "underline",
                  textUnderlineOffset: 3,
                }}
              >
                前の質問に戻る
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="xs-fade" style={{ ...card, overflow: "hidden" }}>
          {/* 見出し */}
          <div style={{ padding: "28px 20px 24px", textAlign: "center" }}>
            <Holly size={40} style={{ margin: "0 auto 10px" }} />
            <Kicker xmas>{r.kicker}</Kicker>
            <h2
              style={{
                margin: "10px 0 0",
                fontFamily: FONT.mincho,
                fontWeight: 600,
                fontSize: 20,
                letterSpacing: "0.06em",
                color: C.ink,
              }}
            >
              {r.heading}
            </h2>
            <p
              style={{
                margin: "10px 0 0",
                fontFamily: FONT.gothic,
                fontWeight: 500,
                fontSize: 14,
                lineHeight: 1.85,
                color: C.inkSoft,
              }}
            >
              {r.copy.map((line, i) => (
                <span key={i} style={{ display: "block" }}>
                  {line}
                </span>
              ))}
            </p>
          </div>

          {/* あなたが選んだこと */}
          <div style={{ padding: "0 20px" }}>
            <p
              style={{
                margin: "0 0 8px",
                fontFamily: FONT.gothic,
                fontSize: 12.5,
                fontWeight: 700,
                letterSpacing: "0.08em",
                color: C.inkSoft,
              }}
            >
              {r.answersHeading}
            </p>
            <ul
              style={{
                listStyle: "none",
                margin: 0,
                padding: "4px 14px",
                borderRadius: 6,
                background: C.blush,
              }}
            >
              {s.questions.map((qq, i) => (
                <li
                  key={qq.label}
                  style={{
                    padding: "10px 0 11px",
                    borderTop: i === 0 ? "none" : `1px solid ${C.line}`,
                  }}
                >
                  <span
                    style={{
                      display: "block",
                      fontFamily: FONT.gothic,
                      fontSize: 11.5,
                      fontWeight: 500,
                      lineHeight: 1.5,
                      color: C.inkSoft,
                    }}
                  >
                    {qq.label}
                  </span>
                  <span
                    style={{
                      display: "block",
                      marginTop: 1,
                      fontFamily: FONT.gothic,
                      fontSize: 14.5,
                      fontWeight: 700,
                      lineHeight: 1.5,
                      color: C.ink,
                    }}
                  >
                    {qq.options[answers[i]] ?? "—"}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* キャンペーン情報 */}
          <div
            style={{
              margin: "28px 20px 0",
              paddingTop: 26,
              borderTop: `1px solid ${C.line}`,
              textAlign: "center",
            }}
          >
            <Kicker xmas>{r.offerKicker}</Kicker>
            <p
              style={{
                margin: "8px 0 12px",
                fontFamily: FONT.mincho,
                fontWeight: 600,
                fontSize: 18,
                letterSpacing: "0.06em",
                color: C.ink,
              }}
            >
              {config.offer.label}
            </p>
            <PriceRow size={84} />
          </div>

          <div style={{ padding: "22px 20px 0" }}>
            <ReserveBy />
          </div>

          <div style={{ padding: "22px 20px 0" }}>
            <GiftLead />
            <div style={{ marginTop: 10 }}>
              <GiftPair />
            </div>
            <p
              style={{
                margin: "10px 0 0",
                textAlign: "center",
                fontFamily: FONT.gothic,
                fontSize: 12,
                fontWeight: 500,
                lineHeight: 1.7,
                color: C.inkSoft,
              }}
            >
              {config.offer.note}
            </p>
          </div>

          <div style={{ padding: "22px 20px 28px" }}>
            <CtaButton />
          </div>
        </div>
      )}
    </section>
  );
}
