"use client";

import { useEffect, useState, type ReactNode } from "react";
import { CHANGE_EVENT, STORAGE_KEY } from "./Diagnosis";

/**
 * 診断の結果が出るまで、診断より下のセクションを隠す。
 *
 * - 一度結果が出たら、そのあと「やり直す」「戻る」を押しても隠し直さない
 *   （読んでいる途中のページが消えると戸惑うため）。再読み込み時は sessionStorage の結果で判定する。
 * - `keepMounted`（既定 true）なら中身は DOM に置いたまま `display: none` で隠す。
 *   フォーム（LPForm）や #form・#features などのアンカー先を最初から用意しておくため。
 *   スティッキーCTAのように表示中しか意味のないものは `keepMounted={false}` で描画自体を止める。
 */
export default function DiagnosisGate({ children, keepMounted = true }: { children: ReactNode; keepMounted?: boolean }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      if (JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null")?.result) setOpen(true);
    } catch {
      /* 読めなければ診断の通知を待つ */
    }
    const onChange = (e: Event) => {
      if ((e as CustomEvent<string | null>).detail) setOpen(true);
    };
    window.addEventListener(CHANGE_EVENT, onChange);
    return () => window.removeEventListener(CHANGE_EVENT, onChange);
  }, []);

  if (!keepMounted) return open ? <>{children}</> : null;
  return <div style={open ? undefined : { display: "none" }}>{children}</div>;
}
