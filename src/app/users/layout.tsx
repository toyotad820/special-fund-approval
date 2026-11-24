import { requireUser } from "@/lib/session";
import { canAdmin } from "@/lib/dal";
import { ROLE_LABEL } from "@/lib/constants";
import { redirect } from "next/navigation";
import NavBar, { type NavItem } from "@/components/NavBar";
import AdminSubNav from "@/components/admin/AdminSubNav";

export default async function UsersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  if (!canAdmin(user)) redirect("/portal");

  const items: NavItem[] = [
    { href: "/portal", label: "系統選單" },
    { href: "/users", label: "系統管理" },
  ];

  return (
    <div className="flex-1 flex flex-col">
      <NavBar
        userName={user.name}
        roleLabel={ROLE_LABEL[user.role]}
        items={items}
        homeHref="/users"
        title="系統管理"
        iconSrc="/icon-system-admin.png"
        showVersion={false}
      />
      <main className="flex-1 w-full mx-auto p-4 sm:p-6">
        <div className="max-w-5xl mx-auto space-y-4">
          <h1 className="text-lg font-bold text-slate-800">系統管理</h1>
          <AdminSubNav />
          {children}
        </div>
      </main>
    </div>
  );
}
