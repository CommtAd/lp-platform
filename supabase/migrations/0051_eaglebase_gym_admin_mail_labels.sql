-- eaglebase-gym（EAGLE BASE）の**店舗宛**通知メールで、予約フォームの追加項目
-- （フリガナ・第3希望・トレーナーの性別・運動経験・相談したいこと・お子さま連れ）を、
-- 末尾の「kana: …」「date3: …」のような英字キーの行ではなく、
-- 「お問い合わせ内容」の中に「ラベル: 値」の同じ書き方で並べる（2026-12-28 ご依頼）。
--
-- adminExtraFields は既存の書式（希望日の行・アトリビューション情報）をそのまま残し、
-- 追加項目だけを差し込む設定。after で差し込む位置（name の後、date2 の後など）を決め、
-- 省略したものは「ご質問・ご相談内容」の直前に入る。送信者宛の確認メールは変わらない。
-- 項目名は apps/lp/clients/eaglebase-gym/config.ts の reserve.form.fields と一致させる。
--
-- それまで confirmation_meta は未設定（{}）。
--
-- 順序: 先に form-submit をデプロイしてから流す（adminExtraFields を知らない版だと無視され、従来どおり英字キーで出る）。
--   supabase functions deploy form-submit --project-ref iqnpypvlpvhneiveihns
--   supabase db query --linked -f supabase/migrations/0051_eaglebase_gym_admin_mail_labels.sql

update public.clients
set confirmation_meta = coalesce(confirmation_meta, '{}'::jsonb) || '{
  "adminExtraFields": [
    { "name": "kana", "label": "フリガナ", "after": "name" },
    { "name": "date3", "time": "time3", "label": "体験希望日 第三希望", "after": "date2" },
    { "name": "trainer_gender", "label": "トレーナーの性別のご希望" },
    { "name": "experience", "label": "運動経験" },
    { "name": "goals", "label": "体験で相談したいこと", "list": true },
    { "name": "kids", "label": "お子さま連れ", "list": true, "valueLabels": { "お子さま連れで来店予定": "あり" } }
  ]
}'::jsonb
where slug = 'eaglebase-gym';

-- 確認用:
--   select slug, confirmation_meta -> 'adminExtraFields'
--   from public.clients where slug = 'eaglebase-gym';
