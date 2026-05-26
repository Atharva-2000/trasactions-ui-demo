import React, { useState } from "react";
import { Transaction, Action } from "../types";
import {
  getAvailableActions, getNextStatus, getStatusBadge,
  getRiskColor, getRiskBg, formatAmount, formatDate
} from "../utils/helpers";
import { updateTransactionStatus } from "../utils/mockApi";

interface Props {
  transaction: Transaction;
  onClose: () => void;
  onUpdated: (updated: Transaction) => void;
  onProcessingChange: (id: string, processing: boolean) => void;
}

export function TransactionDetail({ transaction, onClose, onUpdated, onProcessingChange }: Props) {
  const [confirmAction, setConfirmAction] = useState<Action | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const actions = getAvailableActions(transaction.status);

  async function handleConfirm() {
    if (!confirmAction) return;
    setLoading(true);
    setError(null);
    setSuccessMsg(null);
    onProcessingChange(transaction.id, true);

    try {
      const nextStatus = getNextStatus(confirmAction);
      const updated = await updateTransactionStatus(transaction.id, nextStatus);
      onUpdated(updated);
      setSuccessMsg(`Transaction ${confirmAction.toLowerCase()}d successfully.`);
      setConfirmAction(null);
    } catch (e: any) {
      setError(e.message || "Something went wrong.");
    } finally {
      setLoading(false);
      onProcessingChange(transaction.id, false);
    }
  }

  const actionColors: Record<Action, string> = {
    Approve: "bg-green-600 hover:bg-green-500 text-white",
    Reject: "bg-red-600 hover:bg-red-500 text-white",
    Retry: "bg-blue-600 hover:bg-blue-500 text-white",
    Cancel: "bg-slate-600 hover:bg-slate-500 text-white",
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-700/60">
        <div>
          <p className="text-xs text-slate-500 font-mono">{transaction.id}</p>
          <h2 className="text-lg font-semibold text-slate-100">{transaction.customerName}</h2>
        </div>
        <button onClick={onClose} className="text-slate-500 hover:text-slate-300 transition-colors p-1">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Status + Risk */}
        <div className="flex gap-3">
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border capitalize ${getStatusBadge(transaction.status)}`}>
            {transaction.status}
          </span>
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getRiskBg(transaction.riskScore)} ${getRiskColor(transaction.riskScore)}`}>
            Risk: {transaction.riskScore}/100
          </span>
        </div>

        {/* Amount */}
        <div className="bg-slate-800/50 rounded-lg p-4">
          <p className="text-xs text-slate-500 mb-1">Amount</p>
          <p className="text-2xl font-bold text-slate-100">{formatAmount(transaction.amount, transaction.currency)}</p>
          <p className="text-xs text-slate-500 mt-1 capitalize">{transaction.type}</p>
        </div>

        {/* Details grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { label: "Email", value: transaction.customerEmail },
            { label: "Date", value: formatDate(transaction.createdAt) },
            { label: "Currency", value: transaction.currency },
            { label: "Type", value: transaction.type },
          ].map(({ label, value }) => (
            <div key={label} className="bg-slate-800/30 rounded-lg p-3">
              <p className="text-xs text-slate-500 mb-0.5">{label}</p>
              <p className="text-sm text-slate-200 capitalize">{value}</p>
            </div>
          ))}
        </div>

        {/* Failure reason */}
        {transaction.failureReason && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
            <p className="text-xs text-red-400 mb-1 font-medium uppercase tracking-wider">Failure Reason</p>
            <p className="text-sm text-red-300">{transaction.failureReason}</p>
          </div>
        )}

        {/* Notes */}
        {transaction.notes && transaction.notes.length > 0 && (
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3">
            <p className="text-xs text-yellow-400 mb-2 font-medium uppercase tracking-wider">Notes</p>
            <ul className="space-y-1">
              {transaction.notes.map((note, i) => (
                <li key={i} className="text-sm text-yellow-300 flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-yellow-400 flex-shrink-0" />
                  {note}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Success message */}
        {successMsg && (
          <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3 text-sm text-green-300">
            ✓ {successMsg}
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-sm text-red-300">
            ✗ {error}
          </div>
        )}
      </div>

      {/* Actions */}
      {actions.length > 0 && (
        <div className="p-4 border-t border-slate-700/60">
          {confirmAction ? (
            <div className="space-y-3">
              <p className="text-sm text-slate-300">
                Confirm <strong>{confirmAction}</strong> for <strong>{transaction.id}</strong>?
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  onClick={handleConfirm}
                  disabled={loading}
                  className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${actionColors[confirmAction]}`}
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Processing…
                    </span>
                  ) : (
                    `Yes, ${confirmAction}`
                  )}
                </button>
                <button
                  onClick={() => { setConfirmAction(null); setError(null); }}
                  disabled={loading}
                  className="flex-1 py-2 px-4 rounded-lg text-sm font-medium bg-slate-700 hover:bg-slate-600 text-slate-200 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row gap-2">
              {actions.map((action) => (
                <button
                  key={action}
                  onClick={() => { setError(null); setSuccessMsg(null); setConfirmAction(action); }}
                  className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${actionColors[action]}`}
                >
                  {action}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
