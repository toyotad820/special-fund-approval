"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/users/targets", label: "目標台數" },
  { href: "/users/months", label: "月份開關" },
];

export default function AdminSubNav() {
  const pathname = usePathname();
  // 「人員」包含 /users 與 /users/[id]（編輯人員），但不含另外兩個分頁
  const isOtherTab = TABS.some((t) => pathname.startsWith(t.href));
  const items = [{ href: "/users", label: "人員", active: !isOtherTab }].concat(
    TABS.map((t) => ({ ...t, active: pathname.startsWith(t.href) }))
  );

  return (
    <nav className="flex gap-1 flex-wrap border-b border-slate-200">
      {items.map((it) => (
        <Link
          key={it.href}
          href={it.href}
          aria-current={it.active ? "page" : undefined}
          className={`px-3 py-2.5 text-sm -mb-px border-b-2 ${
            it.active
              ? "font-semibold text-blue-700 border-blue-600"
              : "text-slate-600 border-transparent hover:text-blue-600 hover:border-blue-500"
          }`}
        >
          {it.label}
        </Link>
      ))}
    </nav>
  );
}
