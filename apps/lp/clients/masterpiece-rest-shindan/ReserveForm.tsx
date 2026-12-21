"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import LPForm, { type LPFormField } from "@/components/LPForm";
import { CHANGE_EVENT, STORAGE_KEY } from "./Diagnosis";
import { results, type ResultId } from "./config";

/**
 * 予約フォーム。診断結果が出ていれば、送信データに「診断結果」を添える
 * （通知メールで、どの結果から申し込んだかをスタジオ側が確認できるようにする）。
 * 入力欄にはしない（LPForm の initialValues で値だけ持たせる）。
 */
export default function ReserveForm(props: {
  clientSlug: string;
  fields: LPFormField[];
  thanksHref: string;
  accent: string;
  submitLabel: string;
  submitStyle: CSSProperties;
  disclaimer: ReactNode;
}) {
  const [result, setResult] = useState<ResultId | null>(null);

  useEffect(() => {
    try {
      setResult(JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null")?.result ?? null);
    } catch {
      setResult(null);
    }
    const onChange = (e: Event) => setResult((e as CustomEvent<ResultId | null>).detail);
    window.addEventListener(CHANGE_EVENT, onChange);
    return () => window.removeEventListener(CHANGE_EVENT, onChange);
  }, []);

  const initialValues = result ? { diagnosis: `${result}（${results[result].label}）` } : undefined;

  return <LPForm key={result ?? "none"} {...props} initialValues={initialValues} />;
}
