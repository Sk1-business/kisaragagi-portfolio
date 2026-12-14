import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fillSlot } from "@/lib/store";
import { useAppState } from "@/lib/useAppState";

export function ClaimPage() {
  const { slotId } = useParams();
  const [state, setState] = useAppState();
  const slot = state.slots.find((s) => s.id === slotId);
  const [claimed, setClaimed] = useState(false);

  if (!slot) {
    return (
      <main className="mx-auto max-w-md px-5 py-16 text-center text-sm text-white/60">
        枠が見つかりません。
        <Link to="/" className="mt-4 block text-amber-300">
          トップへ
        </Link>
      </main>
    );
  }

  const d = new Date(slot.at);
  const when = `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;

  function claim() {
    if (!slotId) return;
    setState((s) => fillSlot(s, slotId, "LINEから確保"));
    setClaimed(true);
  }

  if (claimed || slot.status === "filled") {
    return (
      <main className="mx-auto max-w-md px-5 py-16 text-center">
        <p className="text-lg font-medium text-amber-200">枠を確保しました</p>
        <p className="mt-3 text-sm text-white/70">
          {when} · {slot.menu}
        </p>
        <p className="mt-4 text-xs text-white/50">残りの手続きは、お店の既存予約リンクから行います（被せる導線）。</p>
        <a href={state.bookingToolUrl} className="mt-6 inline-block text-sm text-amber-300" target="_blank" rel="noreferrer">
          既存予約へ
        </a>
      </main>
    );
  }

  if (slot.status === "booked") {
    return (
      <main className="mx-auto max-w-md px-5 py-16 text-center text-sm">
        この枠はすでに埋まっています。
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-md px-5 pb-16 pt-10">
      <p className="text-[11px] text-white/45">LINEから開いたページ（デモ）</p>
      <h1 className="mt-3 text-2xl font-semibold">空き枠の確保</h1>
      <p className="mt-4 text-sm text-white/75">
        {state.businessName}
        <br />
        {when} · {slot.menu} · ¥{slot.unitPrice.toLocaleString()}
      </p>
      <button
        type="button"
        onClick={claim}
        className="mt-10 w-full rounded-full bg-amber-500 py-3 text-sm font-medium text-stone-950"
      >
        先着でこの枠を確保する
      </button>
    </main>
  );
}