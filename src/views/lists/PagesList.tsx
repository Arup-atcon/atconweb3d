import type { AdminViewServerProps } from "payload";
import View from "../AtconList/View";
import { pagesConfig } from "../AtconList/configs";

export default async function PagesListView(props: AdminViewServerProps) {
  return <View {...props} config={pagesConfig} />;
}
