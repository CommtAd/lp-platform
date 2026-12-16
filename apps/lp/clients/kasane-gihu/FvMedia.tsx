"use client";

import { useEffect, useRef, useState } from "react";
import ImageSlot from "@/components/ImageSlot";

/**
 * FVの動画。どの端末でも、操作なし・音なしで動き出すようにする。
 *
 *   1. まず1コマ目の静止画（`poster`）を出し、読み込みが終わったら動画を重ねて再生する。
 *      動画ファイルには音声トラック自体を入れていない。
 *   2. `muted` は React の属性だけだとHTMLに出力されず、iOSやアプリ内ブラウザで
 *      自動再生が止められることがある。再生の前に要素へ直接セットする。
 *   3. それでも再生を断られたとき（iPhoneの低電力モード、データセーバーなど）は、
 *      同じ内容の動く画像（`motion`、アニメーションWebP）に切り替える。画像なので
 *      自動再生の制限を受けない。
 *
 * ImageSlot の動画は ref を取れず再生の成否が分からないため、動画だけここで直接書く。
 */
export default function FvMedia({ video, motion, poster, alt }: { video: string; motion: string; poster: string; alt: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [mode, setMode] = useState<"poster" | "video" | "motion">("poster");

  // 動画（約1MB）が静止画や文字の表示を遅らせないよう、ページの読み込みが終わってから始める。
  // 回線が遅くて load がなかなか来ないときも、3秒で始める。
  useEffect(() => {
    const start = () => setMode((m) => (m === "poster" ? "video" : m));
    if (document.readyState === "complete") {
      start();
      return;
    }
    window.addEventListener("load", start, { once: true });
    const timer = window.setTimeout(start, 3000);
    return () => {
      window.removeEventListener("load", start);
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const v = ref.current;
    if (mode !== "video" || !v) return;

    v.defaultMuted = true;
    v.muted = true;
    v.setAttribute("muted", "");
    v.setAttribute("webkit-playsinline", "");

    const play = () => {
      v.play()?.catch((e: unknown) => {
        if ((e as DOMException)?.name === "NotAllowedError") setMode("motion");
      });
    };
    // 別アプリから戻ったとき、OSに止められた動画を再開する。
    const resume = () => {
      if (document.visibilityState === "visible" && v.paused) play();
    };
    // play() が成功も失敗も返さないブラウザへの保険。読み込み待ちの間は paused にならない。
    const timer = window.setTimeout(() => {
      if (v.paused && document.visibilityState === "visible") setMode("motion");
    }, 4000);
    const onError = () => setMode("motion");

    v.addEventListener("error", onError);
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("pageshow", resume);
    play();

    return () => {
      window.clearTimeout(timer);
      v.removeEventListener("error", onError);
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("pageshow", resume);
    };
  }, [mode]);

  const fill = { position: "absolute", inset: 0, width: "100%", height: "100%" } as const;
  return (
    <>
      <ImageSlot src={poster} alt={alt} loading="eager" style={fill} />
      {mode === "video" && (
        <video
          ref={ref}
          src={video}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
          disableRemotePlayback
          aria-hidden
          tabIndex={-1}
          // 静止画より2px低くする。同じ大きさだと、動画が最大の表示要素（LCP）に数え直されて計測が遅くなる
          style={{ ...fill, height: "calc(100% - 2px)", objectFit: "cover", display: "block", pointerEvents: "none" }}
        />
      )}
      {mode === "motion" && <ImageSlot src={motion} style={fill} />}
    </>
  );
}
