import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ROLE_LABEL, STATUS } from "@/lib/constants";
import { type CaseRowData } from "@/components/SortableCaseTable";

// 案件明細的月份選項：該使用者看得到的案件有出現過的月份，加上目前開放申請的月份
// （即使還沒有案件也要能選）。requested 不在選項內（亂填網址）就退回目前開放月份。
export async function getMonthChoices(
  scope: Prisma.CaseWhereInput,
  activeMonth: string,
  requested?: string
): Promise<{ months: string[]; month: string }> {
  const rows = await prisma.case.findMany({
    where: scope,
    distinct: ["month"],
    select: { month: true },
  });
  const months = Array.from(new Set([activeMonth, ...rows.map((r) => r.month)])).sort((a, b) =>
    b.localeCompare(a)
  );
  return { months, month: requested && months.includes(requested) ? requested : activeMonth };
}

export const caseInclude = {
  category: { select: { name: true } },
  submittedBy: { select: { name: true } },
  // 不能在這裡加 orderBy／take：巢狀 include 帶排序或筆數限制時，案件筆數一多
  // （數百筆以上）Prisma 查詢引擎會 panic（"no entry found for key"），整頁 500，
  // 而且 panic 後該行程的引擎無法恢復。只撈 REJECT 紀錄，由 toRow 自己挑最近一筆。
  logs: {
    where: { action: "REJECT" },
    select: { step: true, createdAt: true },
  },
} as const;

export type CaseWithRels = {
  id: string;
  orderNo: string;
  month: string;
  storeCode: string;
  deptCode: string;
  plateName: string;
  categoryNo: string | null;
  carModel: string;
  subsidyDeptCourse: number;
  goldMedal: number;
  silverMedal: number;
  discountTotal: number;
  specialSubsidy: number;
  description: string;
  submittedAt: Date;
  status: string;
  category: { name: string } | null;
  submittedBy: { name: string };
  logs: { step: string; createdAt: Date }[];
};

export function toRow(c: CaseWithRels): CaseRowData {
  const rej =
    c.status === STATUS.REJECTED
      ? c.logs.reduce<CaseWithRels["logs"][number] | undefined>(
          (latest, l) => (!latest || l.createdAt > latest.createdAt ? l : latest),
          undefined
        )
      : undefined;
  return {
    id: c.id,
    orderNo: c.orderNo,
    month: c.month,
    storeDept: `${c.storeCode} / ${c.deptCode}`,
    plateName: c.plateName,
    categoryName: c.category?.name ?? "（尚未選擇）",
    categoryNo: c.categoryNo ?? "",
    carModel: c.carModel,
    subsidyDeptCourse: c.subsidyDeptCourse,
    goldMedal: c.goldMedal,
    silverMedal: c.silverMedal,
    discountTotal: c.discountTotal,
    specialSubsidy: c.specialSubsidy,
    description: c.description,
    submitterName: c.submittedBy.name,
    submittedAt: c.submittedAt.toISOString(),
    status: c.status,
    rejectedByRole: rej ? ROLE_LABEL[rej.step] ?? "" : null,
  };
}
