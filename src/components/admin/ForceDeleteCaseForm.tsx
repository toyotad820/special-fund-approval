"use client";

import { useActionState, useId, useRef, useState } from "react";
import { forceDeleteCase } from "@/lib/admin-actions";
import Modal from "@/components/Modal";

export default function ForceDeleteCaseForm({ orderNo }: { orderNo: string }) {
  const [state, formAction, pending] = useActionState(forceDeleteCase, {});
  const reasonErr = state.fieldErrors?.reason;
  const formRef = useRef<HTMLFormElement>(null);
  const [confirming, setConfirming] = useState(false);
  const reasonId = useId();

  return (
    <>
      <form
        ref={formRef}
        action={formAction}
        className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3"
      >
        <input type="hidden" name="orderNo" value={orderNo} />
        <h2 className="text-sm font-semibold text-slate-700">強制刪除案件</h2>

        {state.error && (
          <p className="text-sm text-rose-600 bg-rose-50 rounded-lg px-3 py-2">
            {state.error}
          </p>
        )}

        <div>
          <label htmlFor={reasonId} className="block text-sm text-slate-600 mb-1">
            刪除原因
          </label>
          <textarea
            id={reasonId}
            name="reason"
            rows={3}
            placeholder="必填，案件刪除後只會留在稽核紀錄"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {reasonErr && <p className="text-xs text-rose-600 mt-1">{reasonErr}</p>}
        </div>

        <button
          type="button"
          onClick={() => setConfirming(true)}
          disabled={pending}
          className="w-full rounded-lg bg-rose-600 text-white py-2.5 font-medium hover:bg-rose-700 disabled:opacity-60"
        >
          強制刪除此案件
        </button>
      </form>

      <Modal open={confirming} onClose={() => setConfirming(false)}>
        <p className="text-sm text-slate-700 mb-5">
          確定要強制刪除訂單 {orderNo} 嗎？案件與審核紀錄會全部刪除，無法復原。
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setConfirming(false)}
            className="flex-1 rounded-lg border border-slate-300 text-slate-600 py-2 text-sm hover:bg-slate-50"
          >
            取消
          </button>
          <button
            type="button"
            onClick={() => {
              setConfirming(false);
              formRef.current?.requestSubmit();
            }}
            className="flex-1 rounded-lg bg-rose-600 text-white py-2 text-sm font-medium hover:bg-rose-700"
          >
            確認刪除
          </button>
        </div>
      </Modal>
    </>
  );
}
