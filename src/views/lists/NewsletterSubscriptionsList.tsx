import type { AdminViewServerProps } from "payload";
import View from "../AtconList/View";
import { newsletterSubscriptionsConfig } from "../AtconList/configs";

export default async function NewsletterSubscriptionsListView(props: AdminViewServerProps) {
  return <View {...props} config={newsletterSubscriptionsConfig} />;
}
