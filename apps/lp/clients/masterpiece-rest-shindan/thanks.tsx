import ThanksView from "../masterpiece-rest/ThanksView";
import config from "./config";

/** /masterpiece-rest-shindan/thanks — 体験予約完了（診断結果は ReservationTracker が添える）。 */
export default function Thanks() {
  return <ThanksView slug={config.slug} title={config.meta.title} status={config.status} />;
}
