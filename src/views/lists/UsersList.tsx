import type { AdminViewServerProps } from "payload";
import View from "../AtconList/View";
import { usersConfig } from "../AtconList/configs";

export default async function UsersListView(props: AdminViewServerProps) {
  return <View {...props} config={usersConfig} />;
}
