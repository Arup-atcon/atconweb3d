import type { AdminViewServerProps } from "payload";
import View from "../AtconList/View";
import { testimonialsConfig } from "../AtconList/configs";

export default async function TestimonialsListView(props: AdminViewServerProps) {
  return <View {...props} config={testimonialsConfig} />;
}
