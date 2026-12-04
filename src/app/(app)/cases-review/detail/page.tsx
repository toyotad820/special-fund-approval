import { redirect } from "next/navigation";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { ROLE, STATUS } from "@/lib/constants";
import SortableCaseTable from "@/components/SortableCaseTable";
import MultiSelectDropdown from "@/components/MultiSelectDropdown";
import MonthSelect from "@/components/MonthSelect";
import { caseInclude, toRow, getMonthChoices } from "@/lib/case-helpers";
import { getActiveMonth } from "@/lib/dal";

export default async function CasesReviewDetailPage({
  searchParams,
}: {
  searchParams: Promise<{ categoryIds?: string | string[]; month?: string }>;
}) {
  const user = await requireUser();
  if (user.role !== ROLE.SUOZHANG) redirect("/");

  const sp = await searchParams;
  // 草稿為私人資料，月份選項也只算看得到的案件（他人的草稿不算）
  const { months, month } = await getMonthChoices(
    {
      storeCode: user.storeCode,
      OR: [{ status: { not: STATUS.DRAFT } }, { submittedById: user.id }],
    },
    await getActiveMonth(),
    sp.month
  );
  const selectedCategoryIds =
    sp.categoryIds === undefined
      ? null
      : Array.isArray(sp.categoryIds)
        ? sp.categoryIds
        : [sp.categoryIds];

  let monthlyWhere: Prisma.CaseWhereInput = {
    storeCode: user.storeCode,
    month,
    OR: [{ status: { not: STATUS.DRAFT } }, { submittedById: user.id }],
  };
  if (selectedCategoryIds) {
    monthlyWhere = { ...monthlyWhere, categoryId: { in: selectedCategoryIds } };
  }

  const [monthly, categories] = await Promise.all([
    prisma.case.findMany({
      where: monthlyWhere,
      include: caseInclude,
      orderBy: { submittedAt: "desc" },
    }),
    prisma.caseCategory.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-bold text-slate-800">案件明細</h1>
        <p className="text-sm text-slate-500">所長 · {user.storeCode}</p>
      </div>

      <section className="space-y-3">
        <h2 className="section-title">
          本所申請明細 · {month}{" "}
          <span className="text-blue-600">({monthly.length})</span>
        </h2>
        <form className="flex flex-wrap items-center gap-2">
          <MonthSelect months={months} value={month} />
          <MultiSelectDropdown
            label="特案類型"
            name="categoryIds"
            groupName="dashboard-filters"
            options={categories.map((c) => ({ value: c.id, label: c.name }))}
          />
          <button type="submit" className="btn btn-primary w-full sm:w-auto">
            查詢
          </button>
        </form>
        <SortableCaseTable rows={monthly.map(toRow)} emptyText="該月份尚無申請" showTotals />
      </section>
    </div>
  );
}
