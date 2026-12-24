"use client";
import { useActionState, useState } from "react";
import { cancelOrderAction, reorderAction } from "@/app/actions";
import { Notice } from "@/components/forms/form";
export function OrderActions({ id, canCancel }: { id: string; canCancel: boolean }) {
  const [re, reorder, a] = useActionState(reorderAction, {}); const [ca, cancel, b] = useActionState(cancelOrderAction, {}); const [ask, setAsk] = useState(false);
  return <div className="mt-6 grid gap-3"><div className="flex flex-wrap gap-3"><form action={reorder}><input type="hidden" name="id" value={id} /><button className="btn btn-grape btn-sm" disabled={a}>Order again</button></form>
    {canCancel && (ask ? <form action={cancel} className="flex flex-wrap items-center gap-3"><input type="hidden" name="id" value={id} /><span className="font-semibold">Cancel this order?</span><button className="btn btn-sm bg-bad text-white" disabled={b}>Yes, cancel it</button><button type="button" className="btn btn-sm btn-line" onClick={() => setAsk(false)}>Keep it</button></form> : <button type="button" className="btn btn-line btn-sm text-bad" onClick={() => setAsk(true)}>Cancel order</button>)}</div><Notice state={re} /><Notice state={ca} /></div>;
}
