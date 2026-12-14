import { Link } from "react-router-dom";
import {
  broadcastRegulars,
  cancelSlot,
  feeYen,
  fillSlot,
  monthlyLossYen,
  netGainYen,
  notifyWaitlist,
  resetDemo,
} from "@/lib/store";
import { useAppState } from "@/lib/useAppState";

function fmt(iso: string) {
  const d = new Date(iso);
  return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
}

const statusLabel: Record<string, string> = {
  booked: "予約済み",
  cancelled: "キャンセル",
  empty: "空き",
  filled: "回収済み",
};

function Panel({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <div className={`rounded-2xl border border-white/10 bg-white/[0.03] ${className}`}>{children}</div>;
}

export function OwnerPage() {
  const [state, setState] = useAppState();
  const loss = monthlyLossYen(state);
  const fee = feeYen(state);
  const net = netGainYen(state);

  return (
    <main className="mx-auto max-w-4xl px-5 pb-16 pt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/" className="text-xs text-white/45">
            ← トップ
          </Link>
          <h1 className="mt-2 text-2xl font-semibold">{state.businessName}</h1>
          <p className="text-xs text-white/55">{state.industry} · 事業者コンソール（デモ）</p>
        </div>
        <button
          type="button"
          onClick={() => {
            resetDemo();
            location.reload();
          }}
          className="rounded-full border border-white/15 px-4 py-2 text-xs text-white/60"
        >
          デモをリセット
        </button>
      </div>

      <Panel className="mt-8 grid gap-4 p-5 sm:grid-cols-3">
        <Metric label="推定キャンセル損失/月" value={`¥${loss.toLocaleString()}`} />
        <Metric label="今月の回収売上" value={`¥${state.recoveredRevenueYen.toLocaleString()}`} accent />
        <Metric label="お客様の手残り（目安）" value={`¥${net.toLocaleString()}`} sub={`料金 ¥${fee.toLocaleString()}`} />
      </Panel>

      <Section title="連携（被せるだけ）">
        <div className="space-y-3 text-xs">
          <Row label="既存予約URL" value={state.bookingToolUrl} />
          <Row label="LINE公式" value={state.lineOfficialName} />
          <p className="text-white/50">予約台帳の移行は不要です。空きが出たタイミングだけ、このレイヤーが動きます。</p>
        </div>
      </Section>

      <Section title="枠の状態">
        <ul className="space-y-3">
          {state.slots.map((slot) => (
            <li key={slot.id} className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-medium">{fmt(slot.at)}</p>
                  <p className="text-xs text-white/55">
                    {slot.menu} · ¥{slot.unitPrice.toLocaleString()} · {statusLabel[slot.status]}
                    {slot.customerName ? ` · ${slot.customerName}` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {slot.status === "booked" && (
                    <button
                      type="button"
                      className="rounded-full bg-white/10 px-3 py-1.5 text-[11px]"
                      onClick={() => setState((s) => cancelSlot(s, slot.id))}
                    >
                      キャンセル発生を記録
                    </button>
                  )}
                  {(slot.status === "cancelled" || slot.status === "empty") && (
                    <>
                      <button
                        type="button"
                        className="rounded-full bg-amber-500/90 px-3 py-1.5 text-[11px] font-medium text-stone-950"
                        onClick={() => setState((s) => notifyWaitlist(s, slot))}
                      >
                        待ち行列へLINE通知
                      </button>
                      <button
                        type="button"
                        className="rounded-full border border-white/15 px-3 py-1.5 text-[11px]"
                        onClick={() => setState((s) => broadcastRegulars(s, slot))}
                      >
                        常連へ一斉案内
                      </button>
                    </>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section title={`キャンセル待ち（${state.waitlist.length}名）`}>
        <ul className="divide-y divide-white/10 rounded-2xl border border-white/10">
          {state.waitlist.map((w) => (
            <li key={w.id} className="flex justify-between gap-3 px-4 py-3 text-sm">
              <span>
                {w.name} · {w.menu}
                <span className="block text-xs text-white/50">{w.preferredTimes}</span>
              </span>
              <span className="text-right text-xs text-white/55">
                {w.lineLinked ? "LINE連携" : "未連携"}
                <br />
                {w.depositPaid ? "デポジット済" : "デポジットなし"}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="デポジット・ポリシー">
        <p className="text-xs text-white/60">
          デポジット {state.depositEnabled ? `¥${state.depositYen.toLocaleString()}（予約時）` : "オフ"} · ポリシー v
          {state.policyVersion}
        </p>
        <pre className="mt-3 max-h-40 overflow-auto rounded-xl bg-black/40 p-3 text-[11px] leading-relaxed whitespace-pre-wrap text-white/70">
          {state.policyText}
        </pre>
      </Section>

      <Section title="LINE送信ログ（模擬）">
        {state.lineLog.length === 0 ? (
          <p className="text-xs text-white/45">まだ送信がありません。「待ち行列へLINE通知」を押してください。</p>
        ) : (
          <ul className="space-y-3">
            {state.lineLog.map((m) => (
              <li key={m.id} className="rounded-xl border border-white/10 p-3 text-xs">
                <p className="text-white/45">
                  {fmt(m.at)} → {m.to}
                </p>
                <p className="mt-2 whitespace-pre-wrap text-white/80">{m.body}</p>
                {m.slotId && (
                  <button
                    type="button"
                    className="mt-2 text-amber-300 underline"
                    onClick={() => setState((s) => fillSlot(s, m.slotId!, m.to))}
                  >
                    デモ：{m.to}が枠を確保したことにする
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </Section>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="mb-3 text-xs tracking-[0.18em] text-white/45">{title}</h2>
      {children}
    </section>
  );
}

function Metric({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: boolean }) {
  return (
    <div>
      <p className="text-[11px] text-white/45">{label}</p>
      <p className={`mt-1 text-xl font-semibold ${accent ? "text-amber-200" : ""}`}>{value}</p>
      {sub && <p className="text-[11px] text-white/45">{sub}</p>}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <p>
      <span className="text-white/45">{label}: </span>
      <span className="break-all">{value}</span>
    </p>
  );
}