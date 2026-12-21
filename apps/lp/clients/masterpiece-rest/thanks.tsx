import config from "./config";
import ThanksView from "./ThanksView";

/** /masterpiece-rest/thanks — 体験予約完了。 */
export default function Thanks() {
  return <ThanksView slug={config.slug} title={config.meta.title} status={config.status} />;
}
