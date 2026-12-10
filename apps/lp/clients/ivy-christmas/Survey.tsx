"use client";

import { useEffect, useRef, useState } from "react";
import ImageSlot from "@/components/ImageSlot";
import config from "./config";
import CtaButton from "./CtaButton";
import { GoldText, RuledLabel, ScriptKicker, XmasSprig } from "./Heading";
import { InfoGrid, OfferCard } from "./OfferBlocks";
import { C, FONT, RED_GRAD } from "./theme";

/**
 * FV＝アンケート（参考デザインと同じく、開いた画面の中で質問に答えられる）。
 *
 *   写真を全面に敷き、生成りのグラデーションで上を明るく → キャッチ・「Christmas Campaign」
 *   → キャンペーンのカード → 深紅の帯の質問カード（全3問）。
 *   回答し終えると同じ場所が「ありがとうございました」＋回答内容＋キャンペーン概要＋CTA に変わる。
 *
 * - 選択肢をタップすると約0.3秒ハイライトしてから次の質問へ（その間は二重入力を受け付けない）。
 * - 左の金の丸ボタンで前の質問に戻れる。選び直した回答は上書きされる。
 * - 回答は端末内だけで使う。送信はしない。CVは予約ページ側で発生する。
 * - アンケートを飛ばして予約したい人向けに、質問カードの下に小さく予約リンクを置く。
 */
export default function Survey() {
  const s = config.survey;
  const r = config.result;
  const h = config.hero;
  const total = s.questions.length;

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const result = useRef<HTMLDivElement>(null);
  const done = step >= total;

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  // 完了画面に切り替わったら、結果の先頭へ静かに移動する。
  useEffect(() => {
    if (!done) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    result.current?.scrollIntoView({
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

  return (
    <section
      id="survey"
      aria-label="クリスマスキャンペーン アンケート"
      style={{ position: "relative", background: C.cream, overflowX: "clip" }}
    >
      {/* 背景の写真＋生成りのグラデーション */}
      <ImageSlot
        src={h.photo.src}
        alt=""
        placeholder="レッスン風景"
        objectPosition={h.photo.position}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      />
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(248,244,237,0.97) 0%, rgba(248,244,237,0.9) 26%, rgba(248,244,237,0.45) 46%, rgba(238,244,248,0.3) 70%, rgba(238,244,248,0.9) 100%)",
        }}
      />

      <div style={{ position: "relative" }}>
        {/* 進捗（上端の細いバー） */}
        <div
          role={done ? undefined : "progressbar"}
          aria-valuemin={done ? undefined : 1}
          aria-valuemax={done ? undefined : total}
          aria-valuenow={done ? undefined : step + 1}
          aria-label={done ? undefined : "アンケートの進み具合"}
          aria-hidden={done ? true : undefined}
          style={{ display: "flex", gap: 6, padding: "10px 20px 0" }}
        >
          {s.questions.map((_, i) => (
            <span
              key={i}
              className="xs-bar"
              style={{
                flex: 1,
                height: 3,
                borderRadius: 2,
                background: done || i <= step ? C.sky : "rgba(78,148,191,0.22)",
              }}
            />
          ))}
        </div>

        {/* キャッチ＋タイトル */}
        <header style={{ position: "relative", padding: "20px 22px 0" }}>
          <h1
            style={{
              margin: 0,
              fontFamily: FONT.mincho,
              fontWeight: 600,
              fontSize: 21,
              lineHeight: 1.6,
              letterSpacing: "0.06em",
              color: C.ink,
            }}
          >
            {h.copy.map((line, i) => (
              <span key={i} style={{ display: "block" }}>
                {line}
              </span>
            ))}
          </h1>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={config.logo.src}
            alt={config.logo.alt}
            width={82}
            height={Math.round((82 * config.logo.height) / config.logo.width)}
            style={{ display: "block", width: 82, height: "auto", marginTop: 18 }}
          />
          <p aria-label="Christmas Campaign" style={{ margin: "4px 0 0", lineHeight: 1 }}>
            <GoldText
              style={{
                display: "block",
                fontFamily: FONT.serifEn,
                fontWeight: 600,
                fontSize: 60,
                lineHeight: 0.95,
                letterSpacing: "0.01em",
              }}
            >
              Christmas
            </GoldText>
            <GoldText
              style={{
                display: "block",
                margin: "-8px 0 0 118px",
                fontFamily: FONT.script,
                fontSize: 38,
                lineHeight: 1.1,
              }}
            >
              Campaign
            </GoldText>
          </p>
          <p
            style={{
              margin: "6px 0 0",
              fontFamily: FONT.mincho,
              fontWeight: 600,
              fontSize: 12,
              letterSpacing: "0.1em",
              color: C.ink,
            }}
          >
            {h.titleJa}
          </p>
          <p
            style={{
              margin: "3px 0 0",
              fontFamily: FONT.mincho,
              fontWeight: 500,
              fontSize: 11,
              letterSpacing: "0.04em",
              color: C.inkSoft,
            }}
          >
            {h.tagline}
          </p>

          <XmasSprig width={150} style={{ position: "absolute", right: -8, top: 70 }} />
        </header>

        {!done ? (
          <>
            <div style={{ margin: "28px 14px 0" }}>
              <OfferCard />
            </div>

            {/* 質問カード */}
            <div style={{ position: "relative", margin: "22px 30px 0" }}>
              <div
                key={step}
                className="xs-step"
                style={{
                  borderRadius: 10,
                  overflow: "hidden",
                  boxShadow: "0 8px 22px rgba(60,40,20,0.22)",
                }}
              >
                <div
                  style={{
                    padding: "12px 16px 14px",
                    background: RED_GRAD,
                    textAlign: "center",
                    borderBottom: `2px solid ${C.gold}`,
                  }}
                >
                  <p
                    style={{
                      margin: 0,
                      fontFamily: FONT.serifEn,
                      fontWeight: 600,
                      fontSize: 15,
                      letterSpacing: "0.12em",
                      color: "#EBD7A4",
                    }}
                  >
                    Q{step + 1} / {total}
                  </p>
                  <h2
                    style={{
                      margin: "4px 0 0",
                      fontFamily: FONT.mincho,
                      fontWeight: 700,
                      fontSize: 17,
                      lineHeight: 1.55,
                      letterSpacing: "0.04em",
                      color: C.white,
                      whiteSpace: "pre-line",
                    }}
                  >
                    {q.question}
                  </h2>
                </div>
                <div
                  style={{
                    display: "grid",
                    gap: 8,
                    padding: "14px 14px 16px",
                    background: "rgba(255,253,248,0.96)",
                  }}
                >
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
                          width: "100%",
                          minHeight: 46,
                          padding: "6px 12px",
                          cursor: "pointer",
                          borderRadius: 999,
                          border: `1px solid ${on ? C.red : "#E1D0A8"}`,
                          background: on ? C.red : C.white,
                          color: on ? C.white : C.ink,
                          fontFamily: FONT.gothic,
                          fontSize: 14.5,
                          fontWeight: 700,
                          lineHeight: 1.4,
                          letterSpacing: "0.02em",
                          boxShadow: on ? "none" : "0 1px 3px rgba(90,70,40,0.08)",
                          WebkitTapHighlightColor: "transparent",
                        }}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>

              {step > 0 && (
                <button
                  type="button"
                  onClick={back}
                  aria-label="前の質問に戻る"
                  style={{
                    position: "absolute",
                    left: -24,
                    top: "50%",
                    width: 34,
                    height: 34,
                    marginTop: -17,
                    padding: 0,
                    border: 0,
                    borderRadius: "50%",
                    background:
                      "radial-gradient(circle at 35% 30%, #F0DCA6 0%, #C9A961 55%, #A07C35 100%)",
                    boxShadow: "0 2px 6px rgba(90,70,40,0.3)",
                    cursor: "pointer",
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      left: 14,
                      top: 13,
                      width: 8,
                      height: 8,
                      borderLeft: `2px solid ${C.white}`,
                      borderBottom: `2px solid ${C.white}`,
                      transform: "rotate(45deg)",
                    }}
                  />
                </button>
              )}
            </div>

            <p style={{ margin: 0, padding: "16px 20px 30px", textAlign: "center" }}>
              <a
                href={config.cta.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  fontFamily: FONT.gothic,
                  fontSize: 12.5,
                  fontWeight: 700,
                  color: C.ink,
                  textUnderlineOffset: 3,
                  padding: "6px 12px",
                  borderRadius: 999,
                  background: "rgba(255,253,248,0.85)",
                }}
              >
                {s.skip} ›
              </a>
            </p>
          </>
        ) : (
          <div
            ref={result}
            className="xs-fade"
            style={{ margin: "24px 14px 0", paddingBottom: 30, scrollMarginTop: 12 }}
          >
            <div
              style={{
                padding: "22px 16px 20px",
                background: "rgba(255,253,248,0.97)",
                border: `1px solid ${C.gold}`,
                borderRadius: 8,
                textAlign: "center",
                boxShadow: "0 6px 18px rgba(90,70,40,0.14)",
              }}
            >
              <ScriptKicker size={32}>{r.script}</ScriptKicker>
              <h2
                style={{
                  margin: "6px 0 0",
                  fontFamily: FONT.mincho,
                  fontWeight: 700,
                  fontSize: 19,
                  lineHeight: 1.6,
                  letterSpacing: "0.04em",
                  color: C.ink,
                }}
              >
                {r.heading.map((line, i) => (
                  <span key={i} style={{ display: "block" }}>
                    {line}
                  </span>
                ))}
              </h2>

              <RuledLabel style={{ marginTop: 18 }}>{r.answersHeading}</RuledLabel>
              <ul
                style={{
                  listStyle: "none",
                  margin: "10px 0 0",
                  padding: 0,
                  display: "grid",
                  gap: 6,
                }}
              >
                {s.questions.map((qq, i) => (
                  <li
                    key={qq.label}
                    style={{
                      padding: "7px 12px 8px",
                      background: C.skyPale,
                      border: `1px solid ${C.skyLine}`,
                      borderRadius: 4,
                      textAlign: "left",
                    }}
                  >
                    <span
                      style={{
                        display: "block",
                        fontFamily: FONT.gothic,
                        fontSize: 11,
                        fontWeight: 700,
                        color: C.skyText,
                      }}
                    >
                      {qq.label}
                    </span>
                    <span
                      style={{
                        display: "block",
                        fontFamily: FONT.gothic,
                        fontSize: 14,
                        fontWeight: 700,
                        color: C.ink,
                      }}
                    >
                      {qq.options[answers[i]] ?? "—"}
                    </span>
                  </li>
                ))}
              </ul>
              <p
                style={{
                  margin: "12px 0 0",
                  fontFamily: FONT.gothic,
                  fontWeight: 500,
                  fontSize: 13.5,
                  lineHeight: 1.8,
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

            <div style={{ marginTop: 26 }}>
              <OfferCard />
            </div>

            <div
              style={{
                marginTop: 16,
                padding: "16px 12px",
                background: "rgba(255,253,248,0.97)",
                border: `1px solid ${C.line}`,
                borderRadius: 8,
              }}
            >
              <RuledLabel>{r.offerHeading}</RuledLabel>
              <div style={{ marginTop: 10 }}>
                <InfoGrid />
              </div>
              <CtaButton marginTop={18} />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
