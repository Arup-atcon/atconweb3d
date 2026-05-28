import type { AdminViewServerProps } from "payload";
import View from "../AtconList/View";
import { jobsConfig } from "../AtconList/configs";

export default async function JobsListView(props: AdminViewServerProps) {
  return <View {...props} config={jobsConfig} />;
}
