import type { AdminViewServerProps } from "payload";
import View from "../AtconList/View";
import { resourcesConfig } from "../AtconList/configs";

export default async function ResourcesListView(props: AdminViewServerProps) {
  return <View {...props} config={resourcesConfig} />;
}
