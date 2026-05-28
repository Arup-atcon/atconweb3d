import type { AdminViewServerProps } from "payload";
import View from "../AtconList/View";
import { insightsConfig } from "../AtconList/configs";

export default async function InsightsListView(props: AdminViewServerProps) {
  return <View {...props} config={insightsConfig} />;
}
