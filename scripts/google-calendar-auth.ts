/**
 * 担当者の Google カレンダーを予約に使うための、リフレッシュトークン取得スクリプト。
 * 手順の全体は docs/google-calendar-booking.md。
 *
 *   GOOGLE_CLIENT_ID=... GOOGLE_CLIENT_SECRET=... npx tsx scripts/google-calendar-auth.ts
 *
 * 1. 表示されたURLをブラウザで開き、**担当者本人のアカウント**でログインして許可する
 * 2. ブラウザが http://127.0.0.1:53682/ に戻ってくると、ターミナルに
 *    `supabase secrets set ...` のコマンドが表示される
 *
 * 取ったトークンはこのスクリプトから外へ送らない（ターミナルに出すだけ）。
 * OAuth クライアントは「デスクトップアプリ」で作ること（ループバックへのリダイレクトが
 * 事前登録なしで通るのはこの種類だけ）。
 */
import { createServer } from "node:http";

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID ?? "";
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET ?? "";
const PORT = 53682;
const REDIRECT_URI = `http://127.0.0.1:${PORT}/`;

/** 予定の作成（Meet付き・招待送信）と、空き時間の参照だけ。予定の中身を読む権限は取らない。 */
const SCOPES = [
  "https://www.googleapis.com/auth/calendar.events",
  "https://www.googleapis.com/auth/calendar.freebusy",
];

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error("GOOGLE_CLIENT_ID と GOOGLE_CLIENT_SECRET を環境変数で渡してください。");
  process.exit(1);
}

const authUrl =
  "https://accounts.google.com/o/oauth2/v2/auth?" +
  new URLSearchParams({
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    response_type: "code",
    scope: SCOPES.join(" "),
    // refresh_token を確実に返させる（2回目以降の許可でも省略させない）。
    access_type: "offline",
    prompt: "consent",
  });

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", REDIRECT_URI);
  const code = url.searchParams.get("code");
  const error = url.searchParams.get("error");
  if (!code) {
    res.writeHead(400, { "content-type": "text/plain; charset=utf-8" }).end(`許可されませんでした: ${error ?? "no code"}`);
    return;
  }

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      redirect_uri: REDIRECT_URI,
      grant_type: "authorization_code",
    }),
  });
  const body = (await tokenRes.json()) as { refresh_token?: string; scope?: string; error?: string };

  if (!tokenRes.ok || !body.refresh_token) {
    res.writeHead(500, { "content-type": "text/plain; charset=utf-8" }).end("トークンを取得できませんでした。ターミナルを確認してください。");
    console.error("取得に失敗しました:", body);
    server.close();
    process.exit(1);
  }

  res
    .writeHead(200, { "content-type": "text/plain; charset=utf-8" })
    .end("完了しました。このタブを閉じてターミナルに戻ってください。");

  console.log("\n許可されたスコープ:", body.scope);
  console.log("\n次のコマンドで Supabase に保存してください（このトークンは他人に共有しないこと）:\n");
  console.log(
    `supabase secrets set GOOGLE_CLIENT_ID='${CLIENT_ID}' GOOGLE_CLIENT_SECRET='${CLIENT_SECRET}' GOOGLE_REFRESH_TOKEN='${body.refresh_token}'\n`,
  );
  server.close();
});

server.listen(PORT, "127.0.0.1", () => {
  console.log("このURLをブラウザで開き、担当者本人のGoogleアカウントで許可してください:\n");
  console.log(authUrl, "\n");
});
