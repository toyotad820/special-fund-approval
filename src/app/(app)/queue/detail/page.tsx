import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { ROLE, STATUS } from "@/lib/constants";
import SortableCaseTable from "@/components/SortableCaseTable";
import MultiSelectDropdown from "@/components/MultiSelectDropdown";
import { caseInclude, toRow } from "@/lib/case-helpers";
import { getActiveMonth } from "@/lib/dal";

function toArray(v: string | string[] | undefined): string[] | null {
  if (v === undefined) return null;
  return Array.isArray(v) ? v : [v];
}

export default async function QueueDetailPage({
  searchParams,
}: {
  searchParams: Promise<{
    storeCodes?: string | string[];
    categoryIds?: string | string[];
    month?: string;
  }>;
}) {
  const user = await requireUser();
  if (
    user.role !== ROLE.BUZHUGUAN &&
    user.role !== ROLE.BENBUZHANG &&
    user.role !== ROLE.STAFF
  )
    redirect("/");

  const sp = await searchParams;
  const activeMonth = await getActiveMonth();

  const [storeRows, categories, monthRows] = await Promise.all([
    prisma.user.findMany({
      where: { storeCode: { not: "HQ" } },
      select: { storeCode: true },
      distinct: ["storeCode"],
    }),
    prisma.caseCategory.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.case.findMany({
      distinct: ["month"],
      select: { month: true },
      orderBy: { month: "desc" },
    }),
  ]);

  // 有案件的月份都能選；就算目前開放申請的月份還沒有任何案件，也要讓它能選
  const months = Array.from(
    new Set([activeMonth, ...monthRows.map((r) => r.month)])
  ).sort((a, b) => b.localeCompare(a));
  const month = sp.month && months.includes(sp.month) ? sp.month : activeMonth;

  const stores = storeRows.map((r) => r.storeCode).sort((a, b) => a.localeCompare(b));

  // 沒有帶篩選參數（第一次進頁）視為不限制；有帶就依選取的值篩選
  const selectedStores = toArray(sp.storeCodes);
  const selectedCategoryIds = toArray(sp.categoryIds);

  const monthlyCases = await prisma.case.findMany({
    where: {
      month,
      status: { not: STATUS.DRAFT },
      ...(selectedStores ? { storeCode: { in: selectedStores } } : {}),
      ...(selectedCategoryIds ? { categoryId: { in: selectedCategoryIds } } : {}),
    },
    include: caseInclude,
    orderBy: { submittedAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-lg font-bold text-slate-800">案件明細</h1>

      <section className="space-y-3">
        <h2 className="section-title">
          申請案件明細 · {month}{" "}
          <span className="text-blue-600">({monthlyCases.length})</span>
        </h2>
        <form className="flex flex-wrap items-center gap-2">
          <select
            name="month"
            defaultValue={month}
            aria-label="月份"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700"
          >
            {months.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <MultiSelectDropdown
            label="所別"
            name="storeCodes"
            groupName="queue-filters"
            options={stores.map((s) => ({ value: s, label: s }))}
          />
          <MultiSelectDropdown
            label="特案類型"
            name="categoryIds"
            groupName="queue-filters"
            options={categories.map((c) => ({ value: c.id, label: c.name }))}
          />
          <button type="submit" className="btn btn-primary w-full sm:w-auto">
            查詢
          </button>
        </form>
        <SortableCaseTable rows={monthlyCases.map(toRow)} emptyText="沒有案件" showTotals />
      </section>
    </div>
  );
}
