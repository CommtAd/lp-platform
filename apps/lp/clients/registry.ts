import type { ComponentType } from "react";

/**
 * Slug → LP module registry. Each client folder default-exports its page.
 * `app/[slug]/page.tsx` resolves the slug against this map.
 */
export const clientRegistry: Record<
  string,
  () => Promise<{ default: ComponentType }>
> = {
  "_base-a": () => import("./_base-a/page"),
  "_base-b": () => import("./_base-b/page"),
  "_base-c": () => import("./_base-c/page"),
  "forest-terrace-hiroshima": () => import("./forest-terrace-hiroshima/page"),
  "lold": () => import("./lold/page"),
  "lold-02": () => import("./lold-02/page"),
  "lavantscene": () => import("./lavantscene/page"),
  "ashibinosato": () => import("./ashibinosato/page"),
  "hotel-racine": () => import("./hotel-racine/page"),
  "kaigyo-support": () => import("./kaigyo-support/page"),
  "the-personal-pilates": () => import("./the-personal-pilates/page"),
  "the-personal-gym": () => import("./the-personal-gym/page"),
  "beat-pilates-nagoyafushimi": () => import("./beat-pilates-nagoyafushimi/page"),
  "beat-pilates-nagoyafushimi-test": () => import("./beat-pilates-nagoyafushimi-test/page"),
  "beat-pilates-toyota": () => import("./beat-pilates-toyota/page"),
  "beat-pilates-toyota2": () => import("./beat-pilates-toyota2/page"),
  "days-pilates": () => import("./days-pilates/page"),
  "soelu-togoshiginza": () => import("./soelu-togoshiginza/page"),
  "soelu-test": () => import("./soelu-test/page"),
  "demo01": () => import("./demo01/page"),
  "wps-pilates": () => import("./wps-pilates/page"),
  "bee-pilates-ebisu": () => import("./bee-pilates-ebisu/page"),
  "bee-pilates-okusawa": () => import("./bee-pilates-okusawa/page"),
  "sakura-yoyogiuehara": () => import("./sakura-yoyogiuehara/page"),
  "sakura-shinjuku-sanchome": () => import("./sakura-shinjuku-sanchome/page"),
  "pilates-rinne-ebina": () => import("./pilates-rinne-ebina/page"),
  "pilates-rinne-tsujido": () => import("./pilates-rinne-tsujido/page"),
  "estudio": () => import("./estudio/page"),
  "training-studio-arcs": () => import("./training-studio-arcs/page"),
  "bloom-pilates": () => import("./bloom-pilates/page"),
  "pilates": () => import("./pilates/page"),
  "seitai": () => import("./seitai/page"),
  "sakura-tokyo": () => import("./sakura-tokyo/page"),
  "sakura-tokyo-christmas": () => import("./sakura-tokyo-christmas/page"),
  "seren-pilates": () => import("./seren-pilates/page"),
  "ivy-fujisawa": () => import("./ivy-fujisawa/page"),
  "ivy-test": () => import("./ivy-test/page"),
  "studio-ivy-fujisawa": () => import("./studio-ivy-fujisawa/page"),
  "ivy-sagamiono": () => import("./ivy-sagamiono/page"),
  "ivy-christmas": () => import("./ivy-christmas/page"),
  "rusk-demo2": () => import("./rusk-demo2/page"),
  "ism-azabujuban": () => import("./ism-azabujuban/page"),
  "b-body-pilates": () => import("./b-body-pilates/page"),
  "kasane-toyohashi": () => import("./kasane-toyohashi/page"),
  "kasane-gihu": () => import("./kasane-gihu/page"),
  "sinnjyukubiyougeka-test": () => import("./sinnjyukubiyougeka-test/page"),
  "sakura-aobadai": () => import("./sakura-aobadai/page"),
  "sakura-shinjuku-sanchome2": () => import("./sakura-shinjuku-sanchome2/page"),
  "sakura-tokyo2": () => import("./sakura-tokyo2/page"),
  "swan-pilates-gamagori": () => import("./swan-pilates-gamagori/page"),
  "sakura-shinjuku-sanchome3": () => import("./sakura-shinjuku-sanchome3/page"),
  "sakura-shinjuku-sanchome4": () => import("./sakura-shinjuku-sanchome4/page"),
  "cocolance-ichikawa": () => import("./cocolance-ichikawa/page"),
  "michelle-pilates-shijonawate": () => import("./michelle-pilates-shijonawate/page"),
  "swan-kariya-nisio": () => import("./swan-kariya-nisio/page"),
  "swan-sakuramachi": () => import("./swan-sakuramachi/page"),
  "eaglebase-gym": () => import("./eaglebase-gym/page"),
  "estudio2": () => import("./estudio2/page"),
  "masterpiece-rest-shindan": () => import("./masterpiece-rest-shindan/page"),
  "calia-pilates": () => import("./calia-pilates/page"),
};

export const clientSlugs = Object.keys(clientRegistry);

/**
 * Slug → 予約の確認・変更・キャンセルのページ（`/{slug}/booking?t=…`）。
 * 予約カレンダーを Google カレンダーと連動させているクライアントだけが持つ
 * （Edge Function booking-manage・docs/google-calendar-booking.md）。
 */
export const clientBookingRegistry: Partial<
  Record<string, () => Promise<{ default: ComponentType }>>
> = {
  "pilates": () => import("./pilates/ManageBooking"),
  "seitai": () => import("./seitai/ManageBooking"),
};

/**
 * Slug → thank-you page module registry. Optional per client — only clients
 * that pass `thanksHref` to `LPForm` need an entry here; others keep the
 * inline thank-you card and are absent from this map.
 */
export const clientThanksRegistry: Partial<
  Record<string, () => Promise<{ default: ComponentType }>>
> = {
  "beat-pilates-nagoyafushimi": () => import("./beat-pilates-nagoyafushimi/thanks"),
  "beat-pilates-nagoyafushimi-test": () => import("./beat-pilates-nagoyafushimi-test/thanks"),
  "kaigyo-support": () => import("./kaigyo-support/thanks"),
  "lold-02": () => import("./lold-02/thanks"),
  "sakura-yoyogiuehara": () => import("./sakura-yoyogiuehara/thanks"),
  "sakura-shinjuku-sanchome": () => import("./sakura-shinjuku-sanchome/thanks"),
  "ism-azabujuban": () => import("./ism-azabujuban/thanks"),
  "eaglebase-gym": () => import("./eaglebase-gym/thanks"),
  "sakura-shinjuku-sanchome2": () => import("./sakura-shinjuku-sanchome2/thanks"),
  "sakura-shinjuku-sanchome3": () => import("./sakura-shinjuku-sanchome3/thanks"),
  "sakura-shinjuku-sanchome4": () => import("./sakura-shinjuku-sanchome4/thanks"),
  "masterpiece-rest-shindan": () => import("./masterpiece-rest-shindan/thanks"),
};

interface ClientMeta {
  title: string;
  description: string;
  ogpImage?: string;
}

/**
 * Slug → config module registry, used only to read `meta` for
 * `generateMetadata` (page tab title / OGP). Kept separate from
 * clientRegistry so metadata resolution doesn't have to render the page.
 */
export const clientMetaRegistry: Record<
  string,
  () => Promise<{ default: { meta: ClientMeta; viewportFit?: "cover" } }>
> = {
  "_base-a": () => import("./_base-a/config"),
  "_base-b": () => import("./_base-b/config"),
  "_base-c": () => import("./_base-c/config"),
  "forest-terrace-hiroshima": () => import("./forest-terrace-hiroshima/config"),
  "lold": () => import("./lold/config"),
  "lold-02": () => import("./lold-02/config"),
  "lavantscene": () => import("./lavantscene/config"),
  "ashibinosato": () => import("./ashibinosato/config"),
  "hotel-racine": () => import("./hotel-racine/config"),
  "kaigyo-support": () => import("./kaigyo-support/config"),
  "the-personal-pilates": () => import("./the-personal-pilates/config"),
  "the-personal-gym": () => import("./the-personal-gym/config"),
  "beat-pilates-nagoyafushimi": () => import("./beat-pilates-nagoyafushimi/config"),
  "beat-pilates-nagoyafushimi-test": () => import("./beat-pilates-nagoyafushimi-test/config"),
  "beat-pilates-toyota": () => import("./beat-pilates-toyota/config"),
  "beat-pilates-toyota2": () => import("./beat-pilates-toyota2/config"),
  "days-pilates": () => import("./days-pilates/config"),
  "soelu-togoshiginza": () => import("./soelu-togoshiginza/config"),
  "soelu-test": () => import("./soelu-test/config"),
  "demo01": () => import("./demo01/config"),
  "wps-pilates": () => import("./wps-pilates/config"),
  "bee-pilates-ebisu": () => import("./bee-pilates-ebisu/config"),
  "bee-pilates-okusawa": () => import("./bee-pilates-okusawa/config"),
  "sakura-yoyogiuehara": () => import("./sakura-yoyogiuehara/config"),
  "sakura-shinjuku-sanchome": () => import("./sakura-shinjuku-sanchome/config"),
  "pilates-rinne-ebina": () => import("./pilates-rinne-ebina/config"),
  "pilates-rinne-tsujido": () => import("./pilates-rinne-tsujido/config"),
  "estudio": () => import("./estudio/config"),
  "training-studio-arcs": () => import("./training-studio-arcs/config"),
  "bloom-pilates": () => import("./bloom-pilates/config"),
  "pilates": () => import("./pilates/config"),
  "seitai": () => import("./seitai/config"),
  "sakura-tokyo": () => import("./sakura-tokyo/config"),
  "sakura-tokyo-christmas": () => import("./sakura-tokyo-christmas/config"),
  "seren-pilates": () => import("./seren-pilates/config"),
  "ivy-fujisawa": () => import("./ivy-fujisawa/config"),
  "ivy-test": () => import("./ivy-test/config"),
  "studio-ivy-fujisawa": () => import("./studio-ivy-fujisawa/config"),
  "ivy-sagamiono": () => import("./ivy-sagamiono/config"),
  "ivy-christmas": () => import("./ivy-christmas/config"),
  "rusk-demo2": () => import("./rusk-demo2/config"),
  "ism-azabujuban": () => import("./ism-azabujuban/config"),
  "b-body-pilates": () => import("./b-body-pilates/config"),
  "kasane-toyohashi": () => import("./kasane-toyohashi/config"),
  "kasane-gihu": () => import("./kasane-gihu/config"),
  "sinnjyukubiyougeka-test": () => import("./sinnjyukubiyougeka-test/config"),
  "sakura-aobadai": () => import("./sakura-aobadai/config"),
  "sakura-shinjuku-sanchome2": () => import("./sakura-shinjuku-sanchome2/config"),
  "sakura-tokyo2": () => import("./sakura-tokyo2/config"),
  "swan-pilates-gamagori": () => import("./swan-pilates-gamagori/config"),
  "sakura-shinjuku-sanchome3": () => import("./sakura-shinjuku-sanchome3/config"),
  "sakura-shinjuku-sanchome4": () => import("./sakura-shinjuku-sanchome4/config"),
  "cocolance-ichikawa": () => import("./cocolance-ichikawa/config"),
  "michelle-pilates-shijonawate": () => import("./michelle-pilates-shijonawate/config"),
  "swan-kariya-nisio": () => import("./swan-kariya-nisio/config"),
  "swan-sakuramachi": () => import("./swan-sakuramachi/config"),
  "eaglebase-gym": () => import("./eaglebase-gym/config"),
  "estudio2": () => import("./estudio2/config"),
  "masterpiece-rest-shindan": () => import("./masterpiece-rest-shindan/config"),
  "calia-pilates": () => import("./calia-pilates/config"),
};
