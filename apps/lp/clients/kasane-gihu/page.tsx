import type { ReactNode } from "react";
import LPShell from "@/components/LPShell";
import LPCanvas from "@/components/LPCanvas";
import ImageSlot from "@/components/ImageSlot";
import FvMedia from "./FvMedia";
import Icon from "./Icon";
import ReserveSticky from "./ReserveSticky";
import ReserveTracker from "./ReserveTracker";
import TelLink from "./TelLink";
import config, { type Photo } from "./config";
import s from "./page.module.css";

/**
 * Pilates KASANE MEGAドン・キホーテUNY岐阜店 — Meta広告用LP。
 *
 *   ヘッダー・オファー帯 → FV（CTA）→ 営業時間と駐車場の帯 → お悩み → 体験レッスン（CTA）
 *   → 入会特典・月会費（CTA）→ 基本クラス → 乗りかえ割 → 更衣室 → 手ぶらでOK
 *   → 選ばれる3つの理由（CTA）→ 体験の流れ → FAQ → アクセス → 予約（CTA）→ フッター ＋ 固定CTA
 *
 * 並びも見た目も ism-azabujuban を参考にした（2026-12-16 の指示）。色・写真・文言はKASANEのもの。
 * お客様の声・代表メッセージ・オンラインにあたる内容は無いので入れていない。
 *
 * 守っているルール:
 *   1. 幅390pxの1枚のキャンバス（CLAUDE.md §16-17）。見た目の値は page.module.css に集約。
 *   2. 予約URLは `config.reserve` の1か所だけ。各ボタンの `data-cta` が計測の content_name になる。
 *   3. 0円の近くには `config.trialTerm` を必ず出す（顧客法務の要請）。
 *   4. 乗りかえ割の6か月の制限は、特典と同じブロックから外さない。
 *   5. 入会特典の対象外・在籍期間の注記も、0円と同じブロックから外さない。
 *
 * 予約は hacomono へ遷移するためページ内フォームを持たない（FORM_EXEMPT 登録済み）。
 */

const c = config;
const reserveHref = `${c.reserve.url}?${new URLSearchParams(c.reserve.defaultUtm)}`;

/** "\n" を <br> にする。改行位置は config 側で指定する。 */
function nl(text: string): ReactNode {
  return text.split("\n").map((part, i) => (
    <span key={i}>
      {i > 0 && <br />}
      {part}
    </span>
  ));
}

function Picture({ img }: { img: Photo }) {
  return (
    <figure className={s.photo}>
      <ImageSlot src={img.src} alt={img.alt} loading="lazy" style={{ width: "100%", aspectRatio: img.ratio }} />
    </figure>
  );
}

function Heading({ en, text }: { en?: string; text: string }) {
  return (
    <>
      {en && (
        <p className={s.eyebrow} aria-hidden>
          {en}
        </p>
      )}
      <h2>{nl(text)}</h2>
    </>
  );
}

function ReserveButton({ position, id }: { position: string; id?: string }) {
  return (
    <a className={s.cta} id={id} data-cta={position} href={reserveHref}>
      <small>{c.reserve.free}</small>
      {c.reserve.label}
      <Icon name="arrow" size={20} />
    </a>
  );
}

/** 入会金と初月会費の0円。 */
function BenefitZeros() {
  return (
    <dl className={s.zeros}>
      {c.benefit.items.map((item) => (
        <div key={item.label}>
          <dt>{item.label}</dt>
          <dd>
            {item.value.slice(0, -1)}
            <small>円</small>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** 入会特典の注記。0円と同じブロックから外さない。 */
function BenefitNotes() {
  return (
    <>
      {c.benefit.notes.map((note) => (
        <p key={note} className={s.note}>
          {nl(note)}
        </p>
      ))}
    </>
  );
}

export default function KasaneGifuLP() {
  const { header, offerBar, fv, stats, who, trial, benefit, price, switchOffer, classes, facility, free, reasons, studio, flow, faq, access, final, footer } = c;
  const reasonItems = [
    { ...reasons.parking, more: null },
    { ...reasons.lesson, more: null },
    { title: studio.heading, body: studio.body, img: studio.main, more: studio.photos },
  ];
  return (
    <LPShell clientSlug={c.slug} fallback={{ name: footer.name.replace("\n", " "), status: "draft" }}>
      {/* 公式サイトとの重複を避けるため、公開後も検索に出さない（本部の方針次第で外す。CONFIRM.md） */}
      <meta name="robots" content="noindex" />
      <link rel="preload" as="image" href={fv.poster} fetchPriority="high" />
      <ReserveTracker reserveUrl={c.reserve.url} />

      <div style={{ background: "#E9E2D5", minHeight: "100vh" }}>
        <LPCanvas background="#FFFFFF" boxShadow="0 0 30px rgba(75,76,64,0.10)" className={s.lp}>
          {/* ロゴデータが未支給のためテキスト表記。支給されたら差し替える（CONFIRM.md） */}
          <header className={s.header}>
            <p className={s.brand}>{header.brand}</p>
            <p>
              {header.place}
              <br />
              <b>{header.parking}</b>
            </p>
          </header>
          <div className={s.offerBar}>
            <p>＼ {offerBar.text} ／</p>
            <p>{offerBar.sub}</p>
          </div>

          <main>
            {/* ── ファーストビュー ── */}
            <section className={`${s.fv} ${s.pale}`}>
              <div className={s.fvPhoto}>
                <FvMedia video={fv.video} motion={fv.motion} poster={fv.poster} alt={fv.alt} />
              </div>
              <div className={s.fvBody}>
                <p className={s.darkPill}>{fv.badge}</p>
                <h1>
                  {fv.catch[0]}
                  <b>{fv.catch[1]}</b>
                </h1>
                {/* 0円の面。カードやバッジに分けず、1枚の面に文字の大きさだけで組む */}
                <div className={s.offer}>
                  <div className={s.offerTrial}>
                    <p>
                      {fv.offer.who}
                      <b>{fv.offer.label}</b>
                      {fv.offer.kind}
                    </p>
                    <strong>
                      0<small>円</small>
                    </strong>
                  </div>
                  <div className={s.offerJoin}>
                    <p>{benefit.condition}</p>
                    <BenefitZeros />
                  </div>
                </div>
                <p className={s.tags}>{fv.tags.join("／")}</p>
                <ReserveButton position="fv" id="cta-fv" />
                <p className={s.under}>{fv.under}</p>
                <p className={s.note}>{c.trialTerm}</p>
                <BenefitNotes />
              </div>
            </section>

            {/* ── 営業時間と駐車場の帯 ── */}
            <section className={s.stats}>
              <h2>{stats.heading}</h2>
              <dl>
                {stats.items.map((item) => (
                  <div key={item.label}>
                    <dt>{item.label}</dt>
                    <dd>{item.value}</dd>
                  </div>
                ))}
              </dl>
              <p>{stats.place}</p>
            </section>

            {/* ── お悩み ── */}
            <section className={s.sec}>
              <Heading text={who.heading} />
              <ul className={s.checks}>
                {who.items.map((item) => (
                  <li key={item.lead}>
                    <span>
                      <Icon name="check" size={15} />
                    </span>
                    <p>
                      <b>{item.lead}</b>
                      {nl(item.body)}
                    </p>
                  </li>
                ))}
              </ul>
              <p className={s.closing}>
                {who.closing.pre}
                <br />
                <b>{who.closing.main}</b>
              </p>
            </section>

            {/* ── 体験レッスン ── */}
            <section className={`${s.sec} ${s.pale}`}>
              <p className={s.eyebrow} aria-hidden>
                Trial Lesson
              </p>
              <h2 className={s.trialTitle}>
                {trial.heading}
                <b>
                  {trial.value}
                  {trial.unit}
                </b>
              </h2>
              <div className={s.pair}>
                {trial.photos.map((photo) => (
                  <Picture key={photo.src} img={photo} />
                ))}
              </div>
              <ul className={s.cards}>
                {trial.items.map((item) => (
                  <li key={item.lead}>
                    <span className={s.round}>
                      <Icon name={item.icon} />
                    </span>
                    <div>
                      <h3>{item.lead}</h3>
                      <p>{item.body}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <ReserveButton position="trial" />
              <p className={s.note}>{c.trialTerm}</p>
            </section>

            {/* ── 入会特典・月会費 ── */}
            <section className={s.cream}>
              <p className={s.ribbon}>
                <i aria-hidden>{benefit.ribbon}</i>
                {benefit.heading}
              </p>
              <div className={s.benefit}>
                <h2>{benefit.condition}</h2>
                <BenefitZeros />
                <BenefitNotes />

                <h3 className={s.subTitle}>
                  {price.heading}
                  <small>（{price.tax}）</small>
                </h3>
                <table className={s.price}>
                  <thead>
                    <tr>
                      <th scope="col">プラン</th>
                      <th scope="col">{price.perLabel}</th>
                      <th scope="col">{price.heading}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {price.plans.map((plan) => (
                      <tr key={plan.times}>
                        <th scope="row">月{plan.times}回</th>
                        <td>{plan.per}円</td>
                        <td>
                          <b>{plan.price}円</b>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className={s.per}>
                  <p>{price.highlight.label}</p>
                  <p>
                    {price.perLabel}
                    <b>
                      {price.highlight.price}
                      <small>円</small>
                    </b>
                  </p>
                </div>
                <p className={s.note}>{nl(price.note)}</p>
                <ReserveButton position="benefit" />
                <p className={s.note}>{c.trialTerm}</p>
              </div>
            </section>

            {/* ── 基本クラス ── */}
            <section className={s.sec}>
              <Heading en="Class" text={classes.title} />
              <Picture img={classes.img} />
              <p className={s.lead}>{nl(classes.body)}</p>
              <p className={s.subTitle}>{classes.minutes}</p>
              <ul className={s.trio}>
                {classes.items.map((item) => (
                  <li key={item.name}>
                    <i aria-hidden>{item.name[0]}</i>
                    <b>{item.theme}</b>
                    {item.name}
                  </li>
                ))}
              </ul>
            </section>

            {/* ── 乗りかえ割 ── */}
            <section className={`${s.sec} ${s.dark}`}>
              <Heading en="Switch" text={switchOffer.heading} />
              <Picture img={switchOffer.img} />
              <div className={s.half}>
                <p>
                  {switchOffer.half.period}
                  <b>{switchOffer.half.label}</b>
                </p>
                <strong>{switchOffer.half.value}</strong>
              </div>
              <div className={s.half}>
                <p>
                  <b>{switchOffer.zero.label}</b>
                </p>
                <strong>{switchOffer.zero.value}</strong>
              </div>
              <p className={s.switchNote}>{nl(switchOffer.note)}</p>
            </section>

            {/* ── 更衣室 ── */}
            <section className={`${s.sec} ${s.pale}`}>
              <Heading en="Facility" text={facility.heading} />
              <div className={s.badged}>
                <Picture img={facility.img} />
                <span className={s.badge}>{facility.badge}</span>
              </div>
              <p className={s.lead}>{nl(facility.body)}</p>
            </section>

            {/* ── 手ぶらでOK ── */}
            <section className={s.sec}>
              <span className={`${s.round} ${s.roundTop}`}>
                <Icon name="bag" size={28} />
              </span>
              <Heading text={free.heading} />
              <p className={s.lead}>{nl(free.body)}</p>
              <ul className={s.chips}>
                {free.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <Picture img={free.img} />
            </section>

            {/* ── 選ばれる3つの理由（3つ目がスタジオ。すべて岐阜店の写真） ── */}
            <section className={`${s.sec} ${s.pale}`}>
              <Heading en="Reason" text={reasons.heading} />
              <ol className={s.reasons}>
                {reasonItems.map((item, i) => (
                  <li key={item.title}>
                    <div className={s.badged}>
                      <Picture img={item.img} />
                      <span className={s.num}>{`0${i + 1}`}</span>
                    </div>
                    <h3>{nl(item.title)}</h3>
                    <p>{nl(item.body)}</p>
                    {item.more && (
                      <ul>
                        {item.more.map((sub) => (
                          <li key={sub.label}>
                            <Picture img={sub.img} />
                            {sub.label}
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ol>
              <ReserveButton position="reason" />
              <p className={s.under}>{final.under}</p>
            </section>

            {/* ── 体験の流れ ── */}
            <section className={s.sec}>
              <Heading en="Flow" text={flow.heading} />
              <Picture img={flow.img} />
              <ol className={s.flow}>
                {flow.steps.map((step, i) => (
                  <li key={step.title}>
                    <i aria-hidden>{i + 1}</i>
                    <h3>
                      {step.title}
                      {step.time && <small>{step.time}</small>}
                    </h3>
                    <p>{nl(step.body)}</p>
                  </li>
                ))}
              </ol>
            </section>

            {/* ── よくある質問 ── */}
            <section className={`${s.sec} ${s.cream}`}>
              <Heading en="FAQ" text={faq.heading} />
              <div className={s.faq}>
                {faq.items.map((item, i) => (
                  <details key={item.q} open={i === 0}>
                    <summary>
                      <i aria-hidden>Q</i>
                      {item.q}
                    </summary>
                    <p>{nl(item.a)}</p>
                  </details>
                ))}
              </div>
            </section>

            {/* ── アクセス ── */}
            <section className={`${s.sec} ${s.pale}`}>
              <Heading en="Access" text={access.heading} />
              <div className={s.store}>
                <ImageSlot src={access.img.src} alt={access.img.alt} loading="lazy" style={{ width: "100%", aspectRatio: access.img.ratio }} />
                <div>
                  <h3>{nl(access.name)}</h3>
                  <dl>
                    {access.rows.map((row) => (
                      <div key={row.label}>
                        <dt>{row.label}</dt>
                        <dd>
                          {row.value === "tel" ? <TelLink tel={access.tel} slug={c.slug} className={s.tel} /> : nl(row.value)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <a className={s.map} href={access.map.url} target="_blank" rel="noopener noreferrer">
                    {access.map.label}
                  </a>
                </div>
              </div>

              <div className={s.way}>
                <h3>{access.parking.heading}</h3>
                <p>{nl(access.parking.body)}</p>
              </div>

              <h3 className={s.subTitle} id="route-title">
                {access.route.heading}
              </h3>
              <ol className={s.route} tabIndex={0} aria-labelledby="route-title">
                {access.route.steps.map((step, i) => (
                  <li key={step.text}>
                    <Picture img={step.img} />
                    <p>
                      <i aria-hidden>{i + 1}</i>
                      {step.text}
                    </p>
                  </li>
                ))}
              </ol>
            </section>

            {/* ── 予約 ── */}
            <section className={s.sec}>
              <Heading en="Reservation" text={final.heading} />
              <Picture img={final.img} />
              <p className={s.lead}>{final.lead}</p>
              <dl className={s.offers}>
                {final.offers.map((offer) => (
                  <div key={offer.label}>
                    <dt>{offer.label}</dt>
                    <dd>{offer.value}</dd>
                  </div>
                ))}
              </dl>
              <p className={s.offersNote}>{final.offersNote}</p>
              <ReserveButton position="final" />
              <p className={s.under}>{final.under}</p>
              <p className={s.note}>{c.trialTerm}</p>
              <BenefitNotes />
            </section>
          </main>

          <footer className={s.footer}>
            <p>{nl(footer.name)}</p>
            <p>{footer.note}</p>
          </footer>
        </LPCanvas>

        <ReserveSticky watchId="cta-fv" className={s.sticky}>
          <LPCanvas background="transparent">
            <div className={`${s.lp} ${s.stickyInner}`}>
              <p>
                {c.sticky.map((offer) => (
                  <span key={offer.label}>
                    {offer.label}
                    <b>{offer.value}</b>
                  </span>
                ))}
              </p>
              <ReserveButton position="sticky" />
            </div>
          </LPCanvas>
        </ReserveSticky>
      </div>
    </LPShell>
  );
}
