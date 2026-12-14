import type { AppState, LineMessage, Slot, WaitlistEntry } from "./types";

export type { AppState };

const KEY = "slot-recover-v1";

const defaultPolicy = `【キャンセルポリシー】
・前日18時以降のキャンセル：施術料の100%
・無断キャンセル：次回予約時にデポジット全額が必要です
・空きが出た場合、キャンセル待ちの方へLINEでご案内します（先着順）`;

function seed(): AppState {
  const now = new Date();
  const d = (h: number) => {
    const t = new Date(now);
    t.setDate(t.getDate() + 1);
    t.setHours(h, 0, 0, 0);
    return t.toISOString();
  };
  return {
    businessName: "キサラギフィット",
    industry: "パーソナルトレーニング",
    bookingToolUrl: "https://example.com/existing-booking/hotpepper",
    lineOfficialName: "@kisaragi-fit",
    monthlyBookings: 120,
    cancelRatePct: 11,
    unitPrice: 12000,
    policyVersion: 1,
    policyText: defaultPolicy,
    depositEnabled: true,
    depositYen: 3000,
    recoveredRevenueYen: 36000,
    waitlist: [
      {
        id: "w1",
        name: "山田",
        lineLinked: true,
        menu: "60分パーソナル",
        preferredTimes: "平日夕方",
        joinedAt: new Date(now.getTime() - 86400000 * 3).toISOString(),
        consentedPolicyVersion: 1,
        depositPaid: true,
      },
      {
        id: "w2",
        name: "佐藤",
        lineLinked: true,
        menu: "60分パーソナル",
        preferredTimes: "土曜午前",
        joinedAt: new Date(now.getTime() - 86400000).toISOString(),
        consentedPolicyVersion: 1,
        depositPaid: false,
      },
    ],
    slots: [
      { id: "s1", at: d(10), menu: "60分パーソナル", unitPrice: 12000, status: "booked", customerName: "田中" },
      { id: "s2", at: d(14), menu: "60分パーソナル", unitPrice: 12000, status: "cancelled", customerName: "鈴木", cancelledAt: now.toISOString() },
      { id: "s3", at: d(16), menu: "90分コンディショニング", unitPrice: 18000, status: "booked", customerName: "高橋" },
      { id: "s4", at: d(18), menu: "60分パーソナル", unitPrice: 12000, status: "empty" },
    ],
    lineLog: [],
  };
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return seed();
    return { ...seed(), ...JSON.parse(raw) } as AppState;
  } catch {
    return seed();
  }
}

export function saveState(state: AppState) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function monthlyLossYen(state: AppState) {
  return Math.round(state.monthlyBookings * (state.cancelRatePct / 100) * state.unitPrice);
}

export function feeYen(state: AppState) {
  return 9800 + Math.round(state.recoveredRevenueYen * 0.2);
}

export function netGainYen(state: AppState) {
  return state.recoveredRevenueYen - feeYen(state);
}

export function cancelSlot(state: AppState, slotId: string): AppState {
  const slots = state.slots.map((s) =>
    s.id === slotId && s.status === "booked"
      ? { ...s, status: "cancelled" as const, cancelledAt: new Date().toISOString(), customerName: s.customerName }
      : s
  );
  return { ...state, slots };
}

export function notifyWaitlist(state: AppState, slot: Slot): AppState {
  const linked = state.waitlist.filter((w) => w.lineLinked);
  if (!linked.length) return state;
  const target = linked[0];
  const at = new Date(slot.at);
  const when = `${at.getMonth() + 1}/${at.getDate()} ${at.getHours()}:${String(at.getMinutes()).padStart(2, "0")}`;
  const msg: LineMessage = {
    id: `line-${Date.now()}`,
    at: new Date().toISOString(),
    to: target.name,
    slotId: slot.id,
    body: `【${state.businessName}】空きが出ました。\n${when} ${slot.menu}\n先着でこの枠を確保できます。\n/claim/${slot.id}`,
  };
  return { ...state, lineLog: [msg, ...state.lineLog] };
}

export function fillSlot(state: AppState, slotId: string, fromName: string): AppState {
  const slot = state.slots.find((s) => s.id === slotId);
  if (!slot || (slot.status !== "cancelled" && slot.status !== "empty")) return state;
  const slots = state.slots.map((s) =>
    s.id === slotId
      ? {
          ...s,
          status: "filled" as const,
          recoveredAt: new Date().toISOString(),
          recoveredBy: fromName,
          customerName: fromName,
        }
      : s
  );
  return {
    ...state,
    slots,
    recoveredRevenueYen: state.recoveredRevenueYen + slot.unitPrice,
  };
}

export function broadcastRegulars(state: AppState, slot: Slot): AppState {
  const msg: LineMessage = {
    id: `line-b-${Date.now()}`,
    at: new Date().toISOString(),
    to: "常連客リスト（48名）",
    slotId: slot.id,
    body: `【${state.businessName}】明日の空き枠です。\n${slot.menu} が1枠あります。ご希望の方はお早めに。`,
  };
  return { ...state, lineLog: [msg, ...state.lineLog] };
}

export function addWaitlist(state: AppState, entry: Omit<WaitlistEntry, "id" | "joinedAt">): AppState {
  const w: WaitlistEntry = {
    ...entry,
    id: `w-${Date.now()}`,
    joinedAt: new Date().toISOString(),
  };
  return { ...state, waitlist: [w, ...state.waitlist] };
}

export function resetDemo() {
  localStorage.removeItem(KEY);
}