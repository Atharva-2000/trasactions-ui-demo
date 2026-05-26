import { Transaction, TransactionStatus } from "../types";

export const initialTransactions: Transaction[] = [
  {
    id: "TXN-1001",
    customerName: "Aarav Sharma",
    customerEmail: "aarav@example.com",
    amount: 4200,
    currency: "INR",
    type: "payment",
    status: "flagged",
    riskScore: 88,
    createdAt: "2026-05-26T09:05:00Z",
    notes: ["Unusual transaction amount"],
  },
  {
    id: "TXN-1002",
    customerName: "Meera Iyer",
    customerEmail: "meera@example.com",
    amount: 120,
    currency: "USDC",
    type: "withdrawal",
    status: "pending",
    riskScore: 24,
    createdAt: "2026-05-26T08:42:00Z",
  },
  {
    id: "TXN-1003",
    customerName: "Kabir Rao",
    customerEmail: "kabir@example.com",
    amount: 8700,
    currency: "INR",
    type: "payment",
    status: "failed",
    riskScore: 51,
    createdAt: "2026-05-25T18:12:00Z",
    failureReason: "Bank declined the transaction",
  },
  {
    id: "TXN-1004",
    customerName: "Sara Khan",
    customerEmail: "sara@example.com",
    amount: 250,
    currency: "USD",
    type: "refund",
    status: "completed",
    riskScore: 8,
    createdAt: "2026-05-25T12:15:00Z",
  },
  {
    id: "TXN-1005",
    customerName: "Priya Nair",
    customerEmail: "priya@example.com",
    amount: 15000,
    currency: "INR",
    type: "payment",
    status: "flagged",
    riskScore: 92,
    createdAt: "2026-05-26T07:30:00Z",
    notes: ["Multiple failed attempts", "New device"],
  },
  {
    id: "TXN-1006",
    customerName: "Rajan Mehta",
    customerEmail: "rajan@example.com",
    amount: 500,
    currency: "USD",
    type: "withdrawal",
    status: "completed",
    riskScore: 12,
    createdAt: "2026-05-24T14:00:00Z",
  },

  {
    id: "TXN-1007",
    customerName: "Neha Verma",
    customerEmail: "neha@example.com",
    amount: 2200,
    currency: "INR",
    type: "payment",
    status: "completed",
    riskScore: 18,
    createdAt: "2026-05-26T06:20:00Z",
  },
  {
    id: "TXN-1008",
    customerName: "Arjun Patel",
    customerEmail: "arjun@example.com",
    amount: 980,
    currency: "USD",
    type: "refund",
    status: "pending",
    riskScore: 34,
    createdAt: "2026-05-26T05:40:00Z",
  },
  {
    id: "TXN-1009",
    customerName: "Ishita Singh",
    customerEmail: "ishita@example.com",
    amount: 41000,
    currency: "INR",
    type: "payment",
    status: "flagged",
    riskScore: 95,
    createdAt: "2026-05-26T05:10:00Z",
    notes: ["Velocity limit exceeded"],
  },
  {
    id: "TXN-1010",
    customerName: "Rahul Kapoor",
    customerEmail: "rahul@example.com",
    amount: 300,
    currency: "USDC",
    type: "withdrawal",
    status: "completed",
    riskScore: 14,
    createdAt: "2026-05-25T21:00:00Z",
  },
  {
    id: "TXN-1011",
    customerName: "Simran Kaur",
    customerEmail: "simran@example.com",
    amount: 7600,
    currency: "INR",
    type: "payment",
    status: "failed",
    riskScore: 67,
    createdAt: "2026-05-25T20:10:00Z",
    failureReason: "Insufficient balance",
  },
  {
    id: "TXN-1012",
    customerName: "Daniel Lee",
    customerEmail: "daniel@example.com",
    amount: 1200,
    currency: "USD",
    type: "refund",
    status: "completed",
    riskScore: 9,
    createdAt: "2026-05-25T19:20:00Z",
  },
  {
    id: "TXN-1013",
    customerName: "Ananya Joshi",
    customerEmail: "ananya@example.com",
    amount: 13400,
    currency: "INR",
    type: "payment",
    status: "pending",
    riskScore: 47,
    createdAt: "2026-05-25T18:45:00Z",
  },
  {
    id: "TXN-1014",
    customerName: "Kunal Deshmukh",
    customerEmail: "kunal@example.com",
    amount: 890,
    currency: "USD",
    type: "withdrawal",
    status: "completed",
    riskScore: 16,
    createdAt: "2026-05-25T16:05:00Z",
  },
  {
    id: "TXN-1015",
    customerName: "Fatima Sheikh",
    customerEmail: "fatima@example.com",
    amount: 5600,
    currency: "INR",
    type: "payment",
    status: "flagged",
    riskScore: 83,
    createdAt: "2026-05-25T14:30:00Z",
    notes: ["Location mismatch"],
  },
];

// Mutable copy for state updates
let transactions: Transaction[] = [
  ...initialTransactions.map((t) => ({ ...t })),
];

export function getTransactions(): Transaction[] {
  return transactions;
}

export function updateTransactionStatus(
  transactionId: string,
  nextStatus: TransactionStatus
): Promise<Transaction> {
  return new Promise((resolve, reject) => {
    const delay = 500 + Math.random() * 1200;

    setTimeout(() => {
      if (Math.random() < 0.2) {
        reject(
          new Error(
            "Unable to update transaction. Please try again."
          )
        );
        return;
      }

      const idx = transactions.findIndex(
        (t) => t.id === transactionId
      );

      if (idx === -1) {
        reject(new Error("Transaction not found."));
        return;
      }

      const updated = {
        ...transactions[idx],
        status: nextStatus,
      };

      transactions[idx] = updated;

      resolve(updated);
    }, delay);
  });
}
