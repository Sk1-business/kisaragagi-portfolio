export type SlotStatus = "booked" | "cancelled" | "empty" | "filled";

export type Slot = {
  id: string;
  at: string;
  menu: string;
  unitPrice: number;
  status: SlotStatus;
  customerName?: string;
  cancelledAt?: string;
  recoveredAt?: string;
  recoveredBy?: string;
};

export type WaitlistEntry = {
  id: string;
  name: string;
  lineLinked: boolean;
  menu: string;
  preferredTimes: string;
  joinedAt: string;
  consentedPolicyVersion: number;
  depositPaid: boolean;
};

export type LineMessage = {
  id: string;
  at: string;
  to: string;
  body: string;
  slotId?: string;
};

export type AppState = {
  businessName: string;
  industry: string;
  bookingToolUrl: string;
  lineOfficialName: string;
  monthlyBookings: number;
  cancelRatePct: number;
  unitPrice: number;
  policyVersion: number;
  policyText: string;
  depositEnabled: boolean;
  depositYen: number;
  slots: Slot[];
  waitlist: WaitlistEntry[];
  lineLog: LineMessage[];
  recoveredRevenueYen: number;
};