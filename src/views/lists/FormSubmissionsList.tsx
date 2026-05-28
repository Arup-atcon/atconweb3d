import type { AdminViewServerProps } from "payload";
import View from "../AtconList/View";
import { formSubmissionsConfig } from "../AtconList/configs";

export default async function FormSubmissionsListView(props: AdminViewServerProps) {
  return <View {...props} config={formSubmissionsConfig} />;
}
