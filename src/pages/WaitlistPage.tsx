import { useState } from "react";
import { Link } from "react-router-dom";
import { addWaitlist } from "@/lib/store";
import { useAppState } from "@/lib/useAppState";

export function WaitlistPage() {
  const [state, setState] = useAppState();
  const [name, setName] = useState("");
  const [menu, setMenu] = useState("60分パーソナル");
  const [times, setTimes] = useState("平日夕方");
  const [policyOk, setPolicyOk] = useState(false);
  const [depositOk, setDepositOk] = useState(false);
  const [done, setDone] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!policyOk) return;
    setState((s) =>
      addWaitlist(s, {
        name: name.trim() || "ゲスト",
        lineLinked: true,
        menu,
        preferredTimes: times,
        consentedPolicyVersion: s.policyVersion,
        depositPaid: depositOk && s.depositEnabled,
      })
    );
    setDone(true);
  }

  if (done) {
    return (
      <main className="mx-auto max-w-md px-5 py-16 text-center">
        <p className="text-sm text-white/70">登録しました。</p>
        <p className="mt-4 text-xs leading-relaxed text-white/55">
          空きが出ると、{state.lineOfficialName} からLINEで届きます。先着で枠を確保できます。
        </p>
        <Link to="/" className="mt-8 inline-block text-sm text-amber-300">
          トップへ
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-md px-5 pb-16 pt-10">
      <Link to="/" className="text-xs text-white/45">
        ← トップ
      </Link>
      <h1 className="mt-4 text-2xl font-semibold">キャンセル待ち</h1>
      <p className="mt-2 text-sm text-white/65">{state.businessName}</p>
      <p className="mt-1 text-xs text-white/45">既存の予約サイトとは別に、空き通知だけ受け取ります。</p>

      <form onSubmit={submit} className="mt-8 space-y-5">
        <Field label="お名前">
          <input
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="山田"
            required
          />
        </Field>
        <Field label="メニュー">
          <select className="input" value={menu} onChange={(e) => setMenu(e.target.value)}>
            <option>60分パーソナル</option>
            <option>90分コンディショニング</option>
          </select>
        </Field>
        <Field label="希望の時間帯">
          <input className="input" value={times} onChange={(e) => setTimes(e.target.value)} />
        </Field>

        <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
          <p className="text-xs font-medium">キャンセルポリシー</p>
          <pre className="mt-2 max-h-32 overflow-auto text-[11px] leading-relaxed whitespace-pre-wrap text-white/65">
            {state.policyText}
          </pre>
          <label className="mt-3 flex items-start gap-2 text-xs">
            <input type="checkbox" checked={policyOk} onChange={(e) => setPolicyOk(e.target.checked)} className="mt-0.5" />
            内容を読み、同意します
          </label>
        </div>

        {state.depositEnabled && (
          <label className="flex items-start gap-2 rounded-2xl border border-amber-500/25 bg-amber-950/20 p-4 text-xs">
            <input type="checkbox" checked={depositOk} onChange={(e) => setDepositOk(e.target.checked)} className="mt-0.5" />
            <span>
              次回予約時にデポジット ¥{state.depositYen.toLocaleString()} を支払う（デモ：チェックのみ。本番はカード決済）
            </span>
          </label>
        )}

        <label className="flex items-center gap-2 text-xs text-white/55">
          <input type="checkbox" defaultChecked className="shrink-0" />
          LINE通知を受け取る（デモではON扱い）
        </label>

        <button
          type="submit"
          disabled={!policyOk}
          className="w-full rounded-full bg-amber-500 py-3 text-sm font-medium text-stone-950 disabled:opacity-40"
        >
          待ちに入る
        </button>
      </form>
    </main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-xs text-white/55">
      {label}
      <div className="mt-1.5">{children}</div>
      <style>{`
        .input {
          width: 100%;
          border-radius: 12px;
          border: 1px solid rgba(255,255,255,0.12);
          background: rgba(0,0,0,0.35);
          padding: 12px 14px;
          font-size: 16px;
          color: #f4f1ea;
        }
      `}</style>
    </label>
  );
}