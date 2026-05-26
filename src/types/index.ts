export type TransactionStatus = "pending" | "completed" | "failed" | "flagged" | "refunded";

export type Transaction = {
  id: string;
  customerName: string;
  customerEmail: string;
  amount: number;
  currency: "INR" | "USDC" | "USD";
  type: "payment" | "withdrawal" | "refund";
  status: TransactionStatus;
  riskScore: number;
  createdAt: string;
  failureReason?: string;
  notes?: string[];
};

export type Action = "Approve" | "Reject" | "Retry" | "Cancel";
