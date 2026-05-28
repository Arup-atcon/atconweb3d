import type { AdminViewServerProps } from "payload";
import View from "../AtconList/View";
import { mediaConfig } from "../AtconList/configs";

export default async function MediaListView(props: AdminViewServerProps) {
  return <View {...props} config={mediaConfig} />;
}
