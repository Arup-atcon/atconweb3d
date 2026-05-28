import type { AdminViewServerProps } from "payload";
import View from "../AtconList/View";
import { analyticsEventsConfig } from "../AtconList/configs";

export default async function AnalyticsEventsListView(props: AdminViewServerProps) {
  return <View {...props} config={analyticsEventsConfig} />;
}
