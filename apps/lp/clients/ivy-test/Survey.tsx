"use client";

import { useEffect, useRef, useState } from "react";
import config from "./config";
import CtaButton from "./CtaButton";
import { GiftLead, GiftPair, PriceRow, ReserveBy } from "./OfferBlocks";
import { Bauble, Bow, Crystal, Divider, SnowField, Sparkles } from "./Ornaments";
import { C, FONT, GOLD_GRAD } from "./theme";

/**
 * 全3問のアンケート → 回答完了画面。
 *
 * - 選択肢をタップすると約0.3秒ハイライトしてから次の質問へ滑らかに切り替わる
 *   （誤タップを防ぐため、その間は二重入力を受け付けない）。
 * - 「前の質問に戻る」で戻れる。選び直した回答は上書きされる。
 * - 回答は端末内だけで使う（結果画面に「あなたが選んだこと」として出すため）。
 *   送信はしない。CVは予約ページ側で発生する。
 * - 完了画面は、リボンがほどけて中身が現れる短いギフト開封演出（約1.4秒）。
 *   CTAは演出の途中でも押せる（オーバーレイは pointer-events: none）。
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

  return (
    <section
      id="survey"
      ref={section}
      aria-label="クリスマスキャンペーン アンケート"
      style={{
        position: "relative",
        background: `radial-gradient(rgba(197,164,109,0.14) 1px, transparent 1.4px) 0 0 / 20px 20px, radial-gradient(130% 70% at 50% 0%, #3B5C4F 0%, ${C.green} 45%, ${C.greenDeep} 100%)`,
        padding: "40px 18px 46px",
        overflow: "hidden",
        scrollMarginTop: 0,
      }}
    >
      <SnowField count={13} fall={760} seed={21} tone="light" />
      <Sparkles
        items={[
          { x: 40, y: 120, size: 14, delay: 0.3 },
          { x: 332, y: 96, size: 18, delay: 1.7 },
          { x: 352, y: 380, size: 12, delay: 2.5 },
          { x: 22, y: 470, size: 16, delay: 1.1 },
        ]}
      />

      {/* 上辺の飾り罫 */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 4,
          background: `linear-gradient(90deg, transparent, ${C.gold}, transparent)`,
          opacity: 0.8,
        }}
      />
      <div
        aria-hidden="true"
        className="xs-sway"
        style={{ position: "absolute", top: 4, left: 22, zIndex: 2 }}
      >
        <Bauble size={22} string={26} tone="gold" />
      </div>
      <div
        aria-hidden="true"
        className="xs-sway"
        style={{
          position: "absolute",
          top: 4,
          right: 28,
          zIndex: 2,
          animationDelay: "-2.4s",
        }}
      >
        <Bauble size={18} string={14} tone="bordeaux" />
      </div>

      {!done && (
        <header
          style={{
            position: "relative",
            zIndex: 2,
            textAlign: "center",
            marginBottom: 14,
          }}
        >
          <p
            className="xs-foil"
            style={{
              margin: 0,
              fontFamily: FONT.script,
              fontStyle: "italic",
              fontWeight: 600,
              fontSize: 18,
              letterSpacing: "0.1em",
            }}
          >
            Your Ideal Body Survey
          </p>
          <h2
            style={{
              margin: "4px 0 0",
              fontFamily: FONT.mincho,
              fontWeight: 600,
              fontSize: 21,
              lineHeight: 1.45,
              letterSpacing: "0.04em",
              color: C.ivory,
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
              letterSpacing: "0.05em",
              color: "rgba(250,245,235,0.9)",
            }}
          >
            {s.lead}
          </p>
          <p
            style={{
              display: "inline-block",
              margin: "8px 0 0",
              padding: "3px 14px",
              border: `1px solid ${C.gold}`,
              borderRadius: 999,
              fontFamily: FONT.gothic,
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: C.goldLight,
            }}
          >
            {s.badge}
          </p>
        </header>
      )}

      {!done ? (
        <div
          style={{
            position: "relative",
            zIndex: 2,
            background: `linear-gradient(${C.ivory}, ${C.ivory}) padding-box, ${GOLD_GRAD} border-box`,
            borderRadius: 8,
            padding: "16px 14px 14px",
            border: "2.5px solid transparent",
            boxShadow: `0 0 0 4px ${C.green}, 0 0 0 5px rgba(197,164,109,0.55), 0 18px 40px rgba(0,0,0,0.3), 0 0 36px rgba(230,211,166,0.16)`,
          }}
        >
          {/* 進捗 */}
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <p
              style={{
                margin: 0,
                fontFamily: FONT.script,
                fontStyle: "italic",
                fontWeight: 600,
                fontSize: 30,
                lineHeight: 1,
                color: C.bordeaux,
                whiteSpace: "nowrap",
              }}
            >
              Q{step + 1}
              <span
                style={{
                  fontSize: 16,
                  marginLeft: 4,
                  color: C.goldDeep,
                }}
              >
                / {total}
              </span>
            </p>
            <div
              role="progressbar"
              aria-valuemin={1}
              aria-valuemax={total}
              aria-valuenow={step + 1}
              aria-label="アンケートの進み具合"
              style={{ flex: 1, display: "flex", gap: 5 }}
            >
              {s.questions.map((_, i) => (
                <span
                  key={i}
                  style={{
                    flex: 1,
                    height: 4,
                    borderRadius: 2,
                    background: C.ivoryDeep,
                    overflow: "hidden",
                  }}
                >
                  <span
                    className="xs-bar"
                    style={{
                      display: "block",
                      height: "100%",
                      background: `linear-gradient(90deg, ${C.gold}, ${C.bordeaux})`,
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
                margin: "12px 0 11px",
                fontFamily: FONT.mincho,
                fontWeight: 700,
                fontSize: 17.5,
                lineHeight: 1.55,
                color: C.ink,
                letterSpacing: "0.02em",
              }}
            >
              {q.question}
            </h3>
            <div style={{ display: "grid", gap: 7 }}>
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
                      padding: "7px 12px",
                      textAlign: "left",
                      cursor: "pointer",
                      borderRadius: 8,
                      border: `1.5px solid ${on ? C.bordeaux : "#D8C79F"}`,
                      background: on ? C.bordeaux : "#FFFFFF",
                      color: on ? C.ivory : C.ink,
                      fontFamily: FONT.gothic,
                      fontSize: 15,
                      fontWeight: 700,
                      lineHeight: 1.4,
                      letterSpacing: "0.02em",
                      WebkitTapHighlightColor: "transparent",
                      boxShadow: on
                        ? "0 6px 14px rgba(133,44,57,0.28), 0 0 0 3px rgba(197,164,109,0.45)"
                        : "0 1px 0 rgba(138,106,50,0.12)",
                    }}
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        flexShrink: 0,
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: 24,
                        height: 24,
                        borderRadius: "50%",
                        border: `1.5px solid ${on ? C.gold : "#C9B27F"}`,
                        background: on ? C.gold : "transparent",
                        color: C.bordeauxDeep,
                        fontSize: 13,
                        fontWeight: 800,
                      }}
                    >
                      {on ? "✓" : ""}
                    </span>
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
                  color: "rgba(250,245,235,0.85)",
                  textDecoration: "underline",
                  textUnderlineOffset: 3,
                }}
              >
                ← 前の質問に戻る
              </button>
            )}
          </div>
        </div>
      ) : (
        <div
          style={{
            position: "relative",
            zIndex: 2,
            borderRadius: 8,
            overflow: "hidden",
            border: "2.5px solid transparent",
            boxShadow: `0 0 0 4px ${C.green}, 0 0 0 5px rgba(197,164,109,0.55), 0 18px 40px rgba(0,0,0,0.3), 0 0 36px rgba(230,211,166,0.16)`,
            background: `linear-gradient(${C.ivory}, ${C.ivory}) padding-box, ${GOLD_GRAD} border-box`,
          }}
        >
          {/* ギフトのリボンがほどけて開く演出 */}
          <div className="xs-gift" aria-hidden="true">
            <div className="xs-gift-top" />
            <div className="xs-gift-bot" />
            <div className="xs-gift-vband" />
            <div className="xs-gift-band xs-gift-band-l" />
            <div className="xs-gift-band xs-gift-band-r" />
            <div className="xs-gift-bow">
              <Bow width={124} />
            </div>
          </div>

          {/* 見出し（ボルドー） */}
          <div
            className="xs-rise"
            style={{
              animationDelay: "0.9s",
              position: "relative",
              padding: "34px 20px 28px",
              textAlign: "center",
              background: `radial-gradient(120% 100% at 50% 0%, #9A3A47 0%, ${C.bordeaux} 55%, ${C.bordeauxDeep} 100%)`,
              color: C.ivory,
            }}
          >
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                top: 14,
                left: 16,
                color: C.gold,
                opacity: 0.85,
              }}
            >
              <Crystal size={20} strokeWidth={1.2} />
            </div>
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                top: 20,
                right: 20,
                color: C.gold,
                opacity: 0.6,
              }}
            >
              <Crystal size={14} strokeWidth={1.2} />
            </div>
            <Sparkles
              items={[
                { x: 56, y: 26, size: 16, delay: 1.2 },
                { x: 300, y: 38, size: 20, delay: 1.8 },
                { x: 24, y: 104, size: 12, delay: 2.4 },
                { x: 340, y: 118, size: 14, delay: 1.5 },
              ]}
            />
            <p
              className="xs-foil"
              style={{
                margin: 0,
                fontFamily: FONT.script,
                fontStyle: "italic",
                fontWeight: 600,
                fontSize: 52,
                lineHeight: 1.1,
              }}
            >
              {r.en}
            </p>
            <h2
              style={{
                margin: "12px 0 0",
                fontFamily: FONT.mincho,
                fontWeight: 700,
                fontSize: 21,
                letterSpacing: "0.04em",
              }}
            >
              {r.heading}
            </h2>
            <div style={{ margin: "16px auto 0", maxWidth: 260 }}>
              <Divider color={C.gold} />
            </div>
            <p
              style={{
                margin: "16px 0 0",
                fontFamily: FONT.mincho,
                fontWeight: 600,
                fontSize: 16,
                lineHeight: 1.85,
                letterSpacing: "0.03em",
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
          <div
            className="xs-rise"
            style={{ animationDelay: "1.05s", padding: "22px 20px 0" }}
          >
            <p
              style={{
                margin: "0 0 10px",
                fontFamily: FONT.gothic,
                fontSize: 12.5,
                fontWeight: 700,
                letterSpacing: "0.12em",
                color: C.goldDeep,
                textAlign: "center",
              }}
            >
              {r.answersHeading}
            </p>
            <ul
              style={{
                listStyle: "none",
                margin: 0,
                padding: 0,
                borderTop: "1px solid #E4D6B4",
              }}
            >
              {s.questions.map((qq, i) => (
                <li
                  key={qq.label}
                  style={{
                    padding: "10px 2px 11px",
                    borderBottom: "1px solid #E4D6B4",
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
                      color: C.bordeaux,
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
            className="xs-rise"
            style={{ animationDelay: "1.2s", padding: "30px 20px 0" }}
          >
            <p
              style={{
                margin: 0,
                textAlign: "center",
                fontFamily: FONT.script,
                fontStyle: "italic",
                fontWeight: 600,
                fontSize: 17,
                letterSpacing: "0.14em",
                color: C.goldDeep,
              }}
            >
              {r.offerKicker}
            </p>
            <p
              style={{
                margin: "6px 0 14px",
                textAlign: "center",
                fontFamily: FONT.mincho,
                fontWeight: 700,
                fontSize: 19,
                color: C.ink,
              }}
            >
              {config.offer.label}
            </p>
            <PriceRow size={92} />
          </div>

          <div
            className="xs-rise"
            style={{ animationDelay: "1.35s", padding: "26px 20px 0" }}
          >
            <p
              style={{
                margin: "0 0 12px",
                textAlign: "center",
                fontFamily: FONT.script,
                fontStyle: "italic",
                fontWeight: 600,
                fontSize: 17,
                letterSpacing: "0.14em",
                color: C.goldDeep,
              }}
            >
              {r.giftKicker}
            </p>
            <GiftLead />
            <div style={{ marginTop: 12 }}>
              <GiftPair />
            </div>
            <p
              style={{
                margin: "12px 0 0",
                textAlign: "center",
                fontFamily: FONT.gothic,
                fontSize: 12.5,
                fontWeight: 500,
                lineHeight: 1.7,
                color: C.inkSoft,
              }}
            >
              {config.offer.note}
            </p>
          </div>

          <div
            className="xs-rise"
            style={{ animationDelay: "1.5s", padding: "22px 20px 30px" }}
          >
            <div style={{ marginBottom: 18 }}>
              <ReserveBy />
            </div>
            <CtaButton />
          </div>
        </div>
      )}
    </section>
  );
}
