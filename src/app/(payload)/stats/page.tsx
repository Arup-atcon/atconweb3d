import { redirect } from "next/navigation";

export default async function StatsRedirect({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const sp = await searchParams;
  const target = sp.range
    ? `/admin/dashboard?range=${encodeURIComponent(sp.range)}`
    : "/admin/dashboard";
  redirect(target);
}
