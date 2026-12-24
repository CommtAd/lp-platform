"use client";

import { useEffect, useRef, useState } from "react";
import ImageSlot from "@/components/ImageSlot";

/**
 * MVの動画。操作なし・音なしで動き出すようにする（sakura-shinjuku-sanchome4/FvMedia.tsx と同じ作り）。
 *
 *   1. まず1コマ目の静止画（`poster`）を出し、ページの読み込みが終わったら動画を重ねて再生する。
 *      動画ファイルには音声トラック自体を入れていない。
 *   2. `muted` は React の属性だけだとHTMLに出力されず、iOSやアプリ内ブラウザで
 *      自動再生が止められることがある。再生の前に要素へ直接セットする。
 *   3. それでも再生を断られたとき（iPhoneの低電力モードなど）は、動画を外して静止画のまま見せる。
 */
export default function MvVideo({ video, poster, alt, position = "center" }: { video: string; poster: string; alt: string; position?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [mode, setMode] = useState<"poster" | "video">("poster");

  // 動画（約2MB）が静止画や文字の表示を遅らせないよう、ページの読み込みが終わってから始める。
  // 回線が遅くて load がなかなか来ないときも、3秒で始める。
  useEffect(() => {
    const start = () => setMode("video");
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
    v.volume = 0;
    v.setAttribute("muted", "");
    v.setAttribute("webkit-playsinline", "");

    const fallback = () => setMode("poster");
    const play = () => {
      v.play()?.catch((e: unknown) => {
        if ((e as DOMException)?.name === "NotAllowedError") fallback();
      });
    };
    // 別アプリから戻ったとき、OSに止められた動画を再開する。
    const resume = () => {
      if (document.visibilityState === "visible" && v.paused) play();
    };

    v.addEventListener("error", fallback);
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("pageshow", resume);
    play();

    return () => {
      v.removeEventListener("error", fallback);
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("pageshow", resume);
    };
  }, [mode]);

  const fill = { position: "absolute", inset: 0, width: "100%", height: "100%" } as const;
  return (
    <>
      <ImageSlot src={poster} alt={alt} loading="eager" objectPosition={position} style={fill} />
      {mode === "video" && (
        <video
          ref={ref}
          src={video}
          poster={poster}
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
          style={{ ...fill, height: "calc(100% - 2px)", objectFit: "cover", objectPosition: position, display: "block", pointerEvents: "none" }}
        />
      )}
    </>
  );
}
