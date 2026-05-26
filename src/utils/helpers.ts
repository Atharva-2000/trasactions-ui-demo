import { Transaction, TransactionStatus, Action } from "../types";

export function getAvailableActions(status: TransactionStatus): Action[] {
  switch (status) {
    case "flagged": return ["Approve", "Reject"];
    case "failed": return ["Retry"];
    case "pending": return ["Cancel"];
    default: return [];
  }
}

export function getNextStatus(action: Action): TransactionStatus {
  switch (action) {
    case "Approve": return "completed";
    case "Reject": return "failed";
    case "Retry": return "pending";
    case "Cancel": return "failed";
  }
}

export function getRiskColor(score: number): string {
  if (score >= 75) return "text-red-400";
  if (score >= 50) return "text-yellow-400";
  return "text-green-400";
}

export function getRiskBg(score: number): string {
  if (score >= 75) return "bg-red-500/10 border-red-500/30";
  if (score >= 50) return "bg-yellow-500/10 border-yellow-500/30";
  return "bg-green-500/10 border-green-500/30";
}

export function getStatusBadge(status: TransactionStatus): string {
  switch (status) {
    case "flagged": return "bg-orange-500/20 text-orange-300 border-orange-500/40";
    case "pending": return "bg-blue-500/20 text-blue-300 border-blue-500/40";
    case "failed": return "bg-red-500/20 text-red-300 border-red-500/40";
    case "completed": return "bg-green-500/20 text-green-300 border-green-500/40";
    case "refunded": return "bg-purple-500/20 text-purple-300 border-purple-500/40";
  }
}

export function formatAmount(amount: number, currency: Transaction["currency"]): string {
  if (currency === "INR") return `₹${amount.toLocaleString("en-IN")}`;
  if (currency === "USD") return `$${amount.toFixed(2)}`;
  return `${amount} USDC`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}
