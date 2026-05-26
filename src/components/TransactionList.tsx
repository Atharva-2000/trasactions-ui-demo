import React from "react";
import { Transaction } from "../types";
import { getRiskColor, getStatusBadge, formatAmount, formatDate } from "../utils/helpers";

interface Props {
  transactions: Transaction[];
  selectedId: string | null;
  onSelect: (t: Transaction) => void;
  processingIds: Set<string>;
}

export function TransactionList({ transactions, selectedId, onSelect, processingIds }: Props) {
  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-slate-500">
        <svg className="w-12 h-12 mb-3 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <p className="text-sm">No transactions found</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[900px] text-sm">
        <thead>
          <tr className="border-b border-slate-700/60 text-xs uppercase tracking-wider text-slate-500">
            <th className="text-left py-3 px-3 sm:px-4 font-medium whitespace-nowrap">Transaction ID</th>
            <th className="text-left py-3 px-3 sm:px-4 font-medium whitespace-nowrap">Customer</th>
            <th className="text-left py-3 px-3 sm:px-4 font-medium whitespace-nowrap">Amount</th>
            <th className="text-left py-3 px-3 sm:px-4 font-medium whitespace-nowrap">Type</th>
            <th className="text-left py-3 px-3 sm:px-4 font-medium whitespace-nowrap">Status</th>
            <th className="text-left py-3 px-3 sm:px-4 font-medium whitespace-nowrap">Risk</th>
            <th className="text-left py-3 px-3 sm:px-4 font-medium whitespace-nowrap">Date</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((txn) => {
            const isSelected = txn.id === selectedId;
            const isProcessing = processingIds.has(txn.id);
            return (
              <tr
                key={txn.id}
                onClick={() => onSelect(txn)}
                className={`
                  border-b border-slate-800/60 cursor-pointer transition-all duration-150
                  ${isSelected ? "bg-indigo-600/10 border-l-2 border-l-indigo-500" : "hover:bg-slate-800/40"}
                  ${isProcessing ? "opacity-60" : ""}
                `}
              >
                <td className="py-3 px-3 sm:px-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-slate-400">{txn.id}</span>
                    {isProcessing && (
                      <span className="inline-block w-3 h-3 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                    )}
                  </div>
                </td>
                <td className="py-3 px-3 sm:px-4 whitespace-nowrap">
                  <span className="text-slate-200 font-medium">{txn.customerName}</span>
                </td>
                <td className="py-3 px-3 sm:px-4 whitespace-nowrap">
                  <span className="font-semibold text-slate-100">{formatAmount(txn.amount, txn.currency)}</span>
                </td>
                <td className="py-3 px-3 sm:px-4 whitespace-nowrap">
                  <span className="capitalize text-slate-400">{txn.type}</span>
                </td>
                <td className="py-3 px-3 sm:px-4 whitespace-nowrap">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border capitalize ${getStatusBadge(txn.status)}`}>
                    {txn.status}
                  </span>
                </td>
                <td className="py-3 px-3 sm:px-4 whitespace-nowrap">
                  <span className={`font-bold text-sm ${getRiskColor(txn.riskScore)}`}>
                    {txn.riskScore}
                  </span>
                </td>
                <td className="py-3 px-3 sm:px-4 whitespace-nowrap">
                  <span className="text-slate-500 text-xs">{formatDate(txn.createdAt)}</span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
