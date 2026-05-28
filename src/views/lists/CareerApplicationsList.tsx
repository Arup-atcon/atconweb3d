import type { AdminViewServerProps } from "payload";
import View from "../AtconList/View";
import { careerApplicationsConfig } from "../AtconList/configs";

export default async function CareerApplicationsListView(props: AdminViewServerProps) {
  return <View {...props} config={careerApplicationsConfig} />;
}
