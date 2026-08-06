import type { AdminViewServerProps } from "payload";
import View from "../AtconList/View";
import { caseStudiesConfig } from "../AtconList/configs";

export default async function CaseStudiesListView(props: AdminViewServerProps) {
  return <View {...props} config={caseStudiesConfig} />;
}
