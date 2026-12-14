import { ArrowRight, Bell, CreditCard, FileCheck, Layers, Link2, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";

function Panel({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <div className={`rounded-2xl border border-white/10 bg-white/[0.03] ${className}`}>{children}</div>;
}

export function LandingPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 pb-16 pt-12">
      <p className="text-[11px] tracking-[0.28em] text-amber-200/70">OVERLAY / 既存予約ツールに被せる</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">空き枠レイヤー</h1>
      <p className="mt-4 text-sm leading-relaxed text-white/72">
        予約管理は作りません。事業者が実際に金を失っている瞬間——キャンセルと無断キャンセルで空いた枠——だけを回収します。
      </p>

      <div className="mt-10 grid gap-3 sm:grid-cols-2">
        {[
          { icon: Bell, title: "キャンセル待ち", body: "空き発生時にLINEで自動通知。先着で繰り上げ。" },
          { icon: CreditCard, title: "予約時デポジット", body: "前払い一部で無断キャンセルを抑止。" },
          { icon: FileCheck, title: "ポリシー同意", body: "キャンセル規定を提示し、同意を残す。" },
          { icon: MessageCircle, title: "常連への一斉案内", body: "空き枠をLINEでまとめて知らせる。" },
        ].map(({ icon: Icon, title, body }) => (
          <Panel key={title} className="flex gap-3 p-4">
            <Icon className="mt-0.5 size-5 shrink-0 text-amber-300/90" />
            <div>
              <h2 className="text-sm font-medium">{title}</h2>
              <p className="mt-1 text-xs leading-relaxed text-white/60">{body}</p>
            </div>
          </Panel>
        ))}
      </div>

      <Panel className="mt-8 flex items-start gap-3 border-amber-500/20 bg-amber-950/20 p-5">
        <Link2 className="size-5 shrink-0 text-amber-300" />
        <p className="text-xs leading-relaxed text-white/75">
          ホットペッパーなど<strong className="font-medium text-white">既存の予約リンクはそのまま</strong>
          。空き枠回収だけをLINEと予約フローに被せるので、導入の摩擦が小さいです。
        </p>
      </Panel>

      <section className="mt-10">
        <h2 className="text-xs tracking-[0.2em] text-white/45">向いている業種</h2>
        <p className="mt-2 text-sm text-white/70">
          単価1万円以上・月100件以上・キャンセル率が高いところ。パーソナルトレーニング、整体・鍼灸、美容医療カウンセリング、ペットトリミングなど。
        </p>
      </section>

      <Panel className="mt-8 p-5">
        <p className="text-xs text-white/45">料金</p>
        <p className="mt-2 text-2xl font-semibold">
          月額 9,800円
          <span className="text-base font-normal text-white/55"> ＋ 回収売上の20%</span>
        </p>
        <p className="mt-3 text-xs leading-relaxed text-white/60">
          例：月100件・単価1万・キャンセル10% → 損失10万円。うち30%回収で+3万円。料金約1.6万円で手残りプラス。
        </p>
      </Panel>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Link
          to="/owner"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-amber-500 px-6 py-3 text-sm font-medium text-stone-950"
        >
          事業者デモを開く
          <ArrowRight className="size-4" />
        </Link>
        <Link to="/waitlist" className="inline-flex items-center justify-center rounded-full border border-white/15 px-6 py-3 text-sm text-white/85">
          お客様（キャンセル待ち）
        </Link>
      </div>

      <p className="mt-8 flex items-center gap-2 text-[11px] text-white/40">
        <Layers className="size-3.5" />
        デモはブラウザ内の模擬データです。本番ではLINE Messaging APIと決済を接続します。
      </p>
    </main>
  );
}