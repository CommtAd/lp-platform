"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import LPForm, { type LPFormField } from "@/components/LPForm";
import { CHANGE_EVENT, STORAGE_KEY } from "./Diagnosis";
import { results, type ResultId } from "./config";
import { holiday } from "./content";

/** 端末の現在日付から days 日後の YYYY-MM-DD。 */
function localDate(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
}

/**
 * 予約フォーム。診断結果が出ていれば、送信データに「診断結果」を添える
 * （通知メールで、どの結果から申し込んだかをスタジオ側が確認できるようにする）。
 * 入力欄にはしない（LPForm の initialValues で値だけ持たせる）。
 * 項目名がそのまま店舗宛メールの見出しになるので、日本語の「診断結果」で送る。
 *
 * 年末年始休業の間は、お知らせを出し、休業明けより前の日付を選べないようにする。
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
  // ページは静的に書き出されるため、休業中かどうかは表示した時点で判定する。
  const [onHoliday, setOnHoliday] = useState(true);

  useEffect(() => setOnHoliday(localDate(0) < holiday.reopen), []);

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

  const initialValues = result ? { 診断結果: `${result}（${results[result].label}）` } : undefined;

  // LPForm の既定は「翌日以降」。休業明け前は reopen を下限にし、明けたら既定に戻す。
  const fields = props.fields.map((f) =>
    f.type === "date" && localDate(1) < holiday.reopen
      ? { ...f, min: holiday.reopen, hint: [holiday.hint, f.hint].filter(Boolean).join("") }
      : f,
  );

  return (
    <>
      {onHoliday && (
        <div style={{ marginBottom: 22, padding: "14px 14px 15px", border: "1px solid #B3403A", borderRadius: 4 }}>
          <p style={{ margin: 0, fontSize: 14, fontWeight: 700, lineHeight: 1.6, color: "#B3403A" }}>{holiday.title}</p>
          <p style={{ margin: "6px 0 0", fontSize: 13, lineHeight: 1.8, color: "#33352E", whiteSpace: "pre-line" }}>
            {holiday.body}
          </p>
        </div>
      )}
      <LPForm
        key={`${result ?? "none"}-${onHoliday}`}
        {...props}
        fields={fields}
        initialValues={initialValues}
        errorMessage={onHoliday ? holiday.error : undefined}
      />
    </>
  );
}
