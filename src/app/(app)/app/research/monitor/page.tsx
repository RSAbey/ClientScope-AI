import { redirect } from "next/navigation";

/** Legacy Job Monitor → Lead Intelligence queue. */
export default function LegacyMonitorRedirect() {
  redirect("/app/research/queue");
}
