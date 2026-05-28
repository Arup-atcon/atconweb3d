import type { AdminViewServerProps } from "payload";
import View from "../AtconList/View";
import { solutionInquiriesConfig } from "../AtconList/configs";

export default async function SolutionInquiriesListView(props: AdminViewServerProps) {
  return <View {...props} config={solutionInquiriesConfig} />;
}
