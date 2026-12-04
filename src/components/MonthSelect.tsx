// 案件明細的月份下拉（單選，放在篩選表單裡，GET 送出 month 參數）
export default function MonthSelect({ months, value }: { months: string[]; value: string }) {
  return (
    <select
      name="month"
      aria-label="月份"
      defaultValue={value}
      className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700"
    >
      {months.map((m) => (
        <option key={m} value={m}>
          {m}
        </option>
      ))}
    </select>
  );
}
