/**
 * 担当者の Google カレンダーを予約に使うための初期設定（対話式）。
 * 手順の全体は docs/google-calendar-booking.md。
 *
 *   npx tsx scripts/google-calendar-auth.ts
 *
 * 聞かれる順に入力するだけでよい:
 *   1. OAuth クライアントの JSON のパス（空 Enter で、ID とシークレットを手入力）
 *   2. ブラウザが開くので、**担当者本人のアカウント**でログインして許可
 *   3. 「Supabase に保存しますか？」で y → `supabase secrets set` まで自動で実行
 *
 * シークレットは入力しても画面に表示しない。リフレッシュトークンも画面に出さず、
 * Supabase へ直接渡す（シェルを通さないので履歴にも残らない）。
 * OAuth クライアントは「デスクトップアプリ」で作ること（ループバックへのリダイレクトが
 * 事前登録なしで通るのはこの種類だけ）。
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { createInterface } from "node:readline/promises";

const PORT = 53682;
const REDIRECT_URI = `http://127.0.0.1:${PORT}/`;
const PROJECT_REF_FILE = "supabase/.temp/project-ref";

/** 予定の作成（Meet付き・招待送信）と、空き時間の参照だけ。予定の中身を読む権限は取らない。 */
const SCOPES = [
  "https://www.googleapis.com/auth/calendar.events",
  "https://www.googleapis.com/auth/calendar.freebusy",
];

const rl = createInterface({ input: process.stdin, output: process.stdout });

/** 入力を画面に出さずに1行読む（シークレット用）。 */
async function askHidden(question: string): Promise<string> {
  const out = rl as unknown as { _writeToOutput: (s: string) => void; output: NodeJS.WriteStream };
  const original = out._writeToOutput.bind(rl);
  process.stdout.write(question);
  out._writeToOutput = (s: string) => {
    if (s.includes("\n") || s.includes("\r")) original("\n");
  };
  const answer = await rl.question("");
  out._writeToOutput = original;
  return answer.trim();
}

function fail(message: string): never {
  console.error(`\n✗ ${message}`);
  rl.close();
  process.exit(1);
}

/** ダウンロードした client_secret_*.json から ID とシークレットを読む。 */
function readClientJson(path: string): { id: string; secret: string } {
  const raw = JSON.parse(readFileSync(path, "utf8")) as {
    installed?: { client_id: string; client_secret: string };
    web?: { client_id: string; client_secret: string };
  };
  if (raw.web) fail("このJSONは「ウェブアプリケーション」のクライアントです。「デスクトップ アプリ」で作り直してください。");
  if (!raw.installed) fail("OAuth クライアントの JSON ではないようです。");
  return { id: raw.installed.client_id, secret: raw.installed.client_secret };
}

async function askClient(): Promise<{ id: string; secret: string }> {
  console.log("━━ 1. OAuth クライアント ━━");
  const path = (await rl.question("ダウンロードしたJSONのパス（ドラッグ＆ドロップ可・空Enterで手入力）: "))
    .trim()
    .replace(/^['"]|['"]$/g, "")
    .replace(/\\ /g, " ");
  if (path) {
    if (!existsSync(path)) fail(`ファイルが見つかりません: ${path}`);
    const c = readClientJson(path);
    console.log(`  クライアントID: ${c.id}`);
    return c;
  }
  const id = (await rl.question("クライアントID: ")).trim();
  if (!id.endsWith(".apps.googleusercontent.com")) fail("クライアントIDは「….apps.googleusercontent.com」で終わる値です。");
  const secret = await askHidden("クライアントシークレット（入力は表示されません）: ");
  if (!secret) fail("クライアントシークレットが空です。");
  return { id, secret };
}

/** ブラウザで許可してもらい、リフレッシュトークンを受け取る。 */
function authorize(client: { id: string; secret: string }): Promise<string> {
  const authUrl =
    "https://accounts.google.com/o/oauth2/v2/auth?" +
    new URLSearchParams({
      client_id: client.id,
      redirect_uri: REDIRECT_URI,
      response_type: "code",
      scope: SCOPES.join(" "),
      // refresh_token を確実に返させる（2回目以降の許可でも省略させない）。
      access_type: "offline",
      prompt: "consent",
    });

  return new Promise((resolve) => {
    const server = createServer(async (req, res) => {
      const url = new URL(req.url ?? "/", REDIRECT_URI);
      const code = url.searchParams.get("code");
      if (!code) {
        res
          .writeHead(400, { "content-type": "text/plain; charset=utf-8" })
          .end(`許可されませんでした: ${url.searchParams.get("error") ?? "no code"}`);
        return;
      }
      const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          code,
          client_id: client.id,
          client_secret: client.secret,
          redirect_uri: REDIRECT_URI,
          grant_type: "authorization_code",
        }),
      });
      const body = (await tokenRes.json()) as { refresh_token?: string; scope?: string; error_description?: string };
      server.close();
      if (!tokenRes.ok || !body.refresh_token) {
        res.writeHead(500, { "content-type": "text/plain; charset=utf-8" }).end("失敗しました。ターミナルを確認してください。");
        fail(`トークンを取得できませんでした: ${body.error_description ?? tokenRes.status}（シークレットの打ち間違いが多い原因です）`);
      }
      const missing = SCOPES.filter((s) => !(body.scope ?? "").includes(s));
      if (missing.length) fail(`許可画面で外されたチェックがあります: ${missing.join(", ")}。もう一度実行し、すべて許可してください。`);
      res
        .writeHead(200, { "content-type": "text/plain; charset=utf-8" })
        .end("完了しました。このタブを閉じてターミナルに戻ってください。");
      resolve(body.refresh_token);
    });

    server.listen(PORT, "127.0.0.1", () => {
      console.log("\n━━ 2. 担当者の許可 ━━");
      console.log("ブラウザを開きます。**予約を受ける担当者本人のアカウント**でログインし、すべて許可してください。");
      console.log("（開かない場合は、このURLを手で開いてください）\n");
      console.log(authUrl, "\n");
      spawnSync("open", [authUrl]);
      console.log("許可を待っています…");
    });
  });
}

/** `supabase secrets set` を、値をシェルに通さずに実行する。 */
function saveToSupabase(values: Record<string, string>): boolean {
  const ref = existsSync(PROJECT_REF_FILE) ? readFileSync(PROJECT_REF_FILE, "utf8").trim() : "";
  if (!ref) fail(`${PROJECT_REF_FILE} がありません。リポジトリ直下で実行してください。`);
  const args = ["secrets", "set", "--project-ref", ref, ...Object.entries(values).map(([k, v]) => `${k}=${v}`)];
  const r = spawnSync("supabase", args, { stdio: ["ignore", "inherit", "inherit"] });
  return r.status === 0;
}

/** CLI が本番プロジェクトを操作できるアカウントでログインしているか。 */
function checkSupabaseAccess(): void {
  const ref = existsSync(PROJECT_REF_FILE) ? readFileSync(PROJECT_REF_FILE, "utf8").trim() : "";
  const r = spawnSync("supabase", ["secrets", "list", "--project-ref", ref], { encoding: "utf8" });
  // 権限が無くても終了コード0で `{"_tag":"Error",...403...}` を返すことがあるので中身も見る。
  if (r.status !== 0 || /"_tag":"Error"|status 403|necessary privileges/.test(`${r.stdout}${r.stderr}`)) {
    fail(
      "Supabase CLI がこのプロジェクトを操作できるアカウントでログインしていません。\n" +
        "  `supabase login` を実行し、CommitAd_rusk 組織のアカウントでログインしてから、もう一度実行してください。",
    );
  }
}

async function main() {
  checkSupabaseAccess();
  const client = await askClient();
  const refreshToken = await authorize(client);

  console.log("\n━━ 3. Supabase に保存 ━━");
  const calendarId = (
    await rl.question("予約を入れるカレンダー（空Enterで担当者のメインカレンダー）: ")
  ).trim();
  const ok = (await rl.question("この内容で Supabase に保存しますか？ (y/N): ")).trim().toLowerCase() === "y";
  if (!ok) fail("保存せずに終了しました。もう一度実行すればやり直せます。");

  const saved = saveToSupabase({
    GOOGLE_CLIENT_ID: client.id,
    GOOGLE_CLIENT_SECRET: client.secret,
    GOOGLE_REFRESH_TOKEN: refreshToken,
    ...(calendarId ? { GOOGLE_CALENDAR_ID: calendarId } : {}),
  });
  if (!saved) fail("Supabase への保存に失敗しました。上のエラーを確認してください。");

  console.log("\n✓ 完了しました。Claude に「終わった」と伝えてください。");
  rl.close();
}

void main();
