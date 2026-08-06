import type { AdminViewServerProps } from "payload";
import View from "../AtconList/View";
import { authorsConfig } from "../AtconList/configs";

export default async function AuthorsListView(props: AdminViewServerProps) {
  return <View {...props} config={authorsConfig} />;
}
