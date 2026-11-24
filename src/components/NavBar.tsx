"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/lib/actions";
import { APP_VERSION, CHANGELOG } from "@/lib/version";

export type NavItem = { href: string; label: string };

export default function NavBar({
  userName,
  roleLabel,
  items,
  homeHref = "/",
  title = "特案支援金報備",
  iconSrc = "/icon-fund.png",
  showVersion = true,
  version = APP_VERSION,
}: {
  userName: string;
  roleLabel: string;
  items: NavItem[];
  homeHref?: string;
  title?: string;
  iconSrc?: string;
  showVersion?: boolean;
  version?: string;
}) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === homeHref ? pathname === homeHref : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-20 bg-white/85 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-5xl mx-auto px-4 py-2 flex items-stretch gap-3">
        {/* logo 用特案支援金報備自己的 icon，高度跟右邊兩排文字疊起來一樣高，不用 TOYOTA 品牌標 */}
        <Link href={homeHref} className="shrink-0 flex items-center">
          {/* eslint-disable-next-line @next/next/no-img-element -- 固定高度貼齊右側兩排文字（動態撐滿在巢狀 flex 下會反過來被 img 原始像素尺寸撐爆，改用固定值） */}
          <img src={iconSrc} alt={title} className="h-14 w-auto rounded-lg" />
        </Link>

        <div className="flex-1 min-w-0 flex flex-col justify-center gap-1">
          {/* 第一排：系統名稱＋版本號　...　角色 */}
          <div className="flex items-center justify-between gap-3">
            <Link href={homeHref} className="flex items-center gap-2 min-w-0">
              <span className="font-bold text-slate-800 text-sm truncate">{title}</span>
              {showVersion && (
                <span
                  title={version === APP_VERSION ? `v${version} · ${CHANGELOG[0]?.note ?? ""}` : `v${version}`}
                  className="text-[10px] font-mono text-slate-400 bg-slate-100 rounded-full px-1.5 py-0.5 whitespace-nowrap cursor-default shrink-0"
                >
                  v{version}
                </span>
              )}
            </Link>
            <div className="flex items-center gap-2.5 text-sm shrink-0">
              {/* 手機版只顯示姓名（角色隱藏）；電腦版角色排前、姓名排後 */}
              <span className="text-xs bg-slate-100 text-slate-600 rounded-full px-2.5 py-0.5 whitespace-nowrap font-medium hidden sm:inline">
                {roleLabel}
              </span>
              <span className="text-slate-600 truncate max-w-[8rem]">
                {userName}
              </span>
            </div>
          </div>

          {/* 第二排：功能項目（手機版裝不下時整排換行，跟第一排左邊對齊）　...　登出
              items-start sm:items-center：手機版換行時登出要貼齊第一行；電腦版空間夠、單行不受影響，維持原本置中 */}
          <div className="flex items-start sm:items-center justify-between gap-3">
            {/* items-start sm:items-center：手機版 2 行的 4 字標籤跟 1 行的 2 字標籤混在同一排時，
                items-center 會把矮的單行項目往下壓置中，改頂部對齊才會齊頭；電腦版都單行維持原本置中 */}
            <nav className="flex items-start sm:items-center flex-wrap gap-x-0.5 gap-y-0 text-sm min-w-0 -ml-1 sm:-ml-3">
              {items.map((it) => {
                const active = isActive(it.href);
                // 4 字標籤只在手機版用 max-w 斷成「2+2」兩行（不是靠 flex-shrink 擠壓，
                // 避免容器一擠就壓成單字直排）；電腦版空間夠，維持原本單行不換行
                const longLabel = it.label.length > 2;
                return (
                  <Link
                    key={it.href}
                    href={it.href}
                    className={`${longLabel ? "text-balance max-w-[2.7rem] sm:max-w-none text-center sm:text-left leading-tight sm:whitespace-nowrap px-0.5" : "whitespace-nowrap px-2"} sm:px-3 py-1.5 rounded-lg font-medium transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 ${
                      active
                        ? "bg-blue-50 text-blue-700"
                        : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"
                    }`}
                  >
                    {it.label}
                  </Link>
                );
              })}
            </nav>
            <form action={logout} className="shrink-0">
              <button className="whitespace-nowrap text-slate-400 hover:text-rose-600 transition-colors font-bold px-1.5 py-2.5 -my-1 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/50">
                登出
              </button>
            </form>
          </div>
        </div>
      </div>
    </header>
  );
}
