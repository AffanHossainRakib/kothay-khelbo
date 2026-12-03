import { DashboardShell } from "@/components/layout/DashboardShell";

export default function OwnerLayout({ children }: LayoutProps<"/owner">) {
  return <DashboardShell area="owner">{children}</DashboardShell>;
}
