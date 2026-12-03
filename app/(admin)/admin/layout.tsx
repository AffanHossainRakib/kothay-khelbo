import { DashboardShell } from "@/components/layout/DashboardShell";

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <DashboardShell area="admin">{children}</DashboardShell>;
}
