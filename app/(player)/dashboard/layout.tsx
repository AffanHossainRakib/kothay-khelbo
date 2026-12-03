import { DashboardShell } from "@/components/layout/DashboardShell";

export default function PlayerLayout({ children }: LayoutProps<"/dashboard">) {
  return <DashboardShell area="player">{children}</DashboardShell>;
}
