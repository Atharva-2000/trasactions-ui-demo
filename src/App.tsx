import React, { useState, useEffect, useMemo } from "react";
import { Transaction, TransactionStatus } from "./types";
import { getTransactions } from "./utils/mockApi";
import { TransactionList } from "./components/TransactionList";
import { TransactionDetail } from "./components/TransactionDetail";

type SortKey = "newest" | "risk";

const STATUS_OPTIONS: (TransactionStatus | "all")[] = [
  "all",
  "flagged",
  "pending",
  "failed",
  "completed",
  "refunded",
];

const ITEMS_PER_PAGE = 10;

export default function App() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<TransactionStatus | "all">(
    "all"
  );
  const [sortKey, setSortKey] = useState<SortKey>("newest");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [processingIds, setProcessingIds] = useState<Set<string>>(new Set());

  const [currentPage, setCurrentPage] = useState(1);

  const filtered = useMemo(() => {
    let result = transactions;

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (t) =>
          t.id.toLowerCase().includes(q) ||
          t.customerName.toLowerCase().includes(q)
      );
    }

    if (statusFilter !== "all") {
      result = result.filter((t) => t.status === statusFilter);
    }

    result = [...result].sort((a, b) =>
      sortKey === "newest"
        ? new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
        : b.riskScore - a.riskScore
    );

    return result;
  }, [transactions, search, statusFilter, sortKey]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);

  const paginatedTransactions = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filtered.slice(start, start + ITEMS_PER_PAGE);
  }, [filtered, currentPage]);

  const selected =
    transactions.find((t) => t.id === selectedId) ?? null;

  function handleUpdated(updated: Transaction) {
    setTransactions((prev) =>
      prev.map((t) => (t.id === updated.id ? updated : t))
    );
  }

  function handleProcessingChange(
    id: string,
    isProcessing: boolean
  ) {
    setProcessingIds((prev) => {
      const next = new Set(prev);
      isProcessing ? next.add(id) : next.delete(id);
      return next;
    });
  }

  const counts = useMemo(() => {
    const c: Partial<
      Record<TransactionStatus | "all", number>
    > = { all: transactions.length };

    transactions.forEach((t) => {
      c[t.status] = (c[t.status] ?? 0) + 1;
    });

    return c;
  }, [transactions]);

  useEffect(() => {
    const transactionsList: Transaction[] = getTransactions();
    setTransactions(transactionsList);
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, sortKey]);

  return (
    // <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
    //   {/* Top bar */}
    //   <header className="border-b border-slate-800 px-6 py-4 flex items-center justify-between">
    //     <div className="flex items-center gap-3">
    //       <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
    //         <svg
    //           className="w-4 h-4 text-white"
    //           fill="none"
    //           viewBox="0 0 24 24"
    //           stroke="currentColor"
    //         >
    //           <path
    //             strokeLinecap="round"
    //             strokeLinejoin="round"
    //             strokeWidth={2}
    //             d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
    //           />
    //         </svg>
    //       </div>

    //       <div>
    //         <h1 className="text-base font-semibold text-slate-100">
    //           Payment Ops Inbox
    //         </h1>

    //         <p className="text-xs text-slate-500">
    //           {transactions.length} transactions
    //         </p>
    //       </div>
    //     </div>
    //   </header>

    //   <div className="flex h-[calc(100vh-65px)]">
    //     {/* Left panel */}
    //     <div className="flex-1 flex flex-col min-w-0 border-r border-slate-800">
    //       {/* Filters */}
    //       <div className="p-4 border-b border-slate-800 space-y-3">
    //         <div className="flex gap-3">
    //           {/* Search */}
    //           <div className="relative flex-1">
    //             <svg
    //               className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500"
    //               fill="none"
    //               viewBox="0 0 24 24"
    //               stroke="currentColor"
    //             >
    //               <path
    //                 strokeLinecap="round"
    //                 strokeLinejoin="round"
    //                 strokeWidth={2}
    //                 d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
    //               />
    //             </svg>

    //             <input
    //               type="text"
    //               placeholder="Search by ID or customer name…"
    //               value={search}
    //               onChange={(e) => setSearch(e.target.value)}
    //               className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
    //             />
    //           </div>

    //           {/* Sort */}
    //           <select
    //             value={sortKey}
    //             onChange={(e) =>
    //               setSortKey(e.target.value as SortKey)
    //             }
    //             className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-indigo-500"
    //           >
    //             <option value="newest">Newest first</option>
    //             <option value="risk">Highest risk</option>
    //           </select>
    //         </div>

    //         {/* Status tabs */}
    //         <div className="flex gap-1.5 flex-wrap">
    //           {STATUS_OPTIONS.map((s) => (
    //             <button
    //               key={s}
    //               onClick={() => setStatusFilter(s)}
    //               className={`px-3 py-1 rounded-full text-xs font-medium capitalize transition-colors ${
    //                 statusFilter === s
    //                   ? "bg-indigo-600 text-white"
    //                   : "bg-slate-800 text-slate-400 hover:bg-slate-700"
    //               }`}
    //             >
    //               {s}{" "}
    //               {counts[s] !== undefined
    //                 ? `(${counts[s]})`
    //                 : ""}
    //             </button>
    //           ))}
    //         </div>
    //       </div>

    //       {/* Table */}
    //       <div className="flex-1 overflow-y-auto">
    //         <TransactionList
    //           transactions={paginatedTransactions}
    //           selectedId={selectedId}
    //           onSelect={(t) => setSelectedId(t.id)}
    //           processingIds={processingIds}
    //         />
    //         {/* Pagination */}
    //         {filtered.length > 0 && (
    //           <div className="px-4 py-3 flex items-center justify-between">
    //             <p className="text-xs text-slate-500">
    //               Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1}
    //               {" - "}
    //               {Math.min(
    //                 currentPage * ITEMS_PER_PAGE,
    //                 filtered.length
    //               )}{" "}
    //               of {filtered.length}
    //             </p>

    //             <div className="flex items-center gap-2">
    //               <button
    //                 disabled={currentPage === 1}
    //                 onClick={() =>
    //                   setCurrentPage((prev) => prev - 1)
    //                 }
    //                 className="px-3 py-1.5 text-sm rounded-lg border border-slate-700 bg-slate-800 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-700 transition-colors"
    //               >
    //                 Previous
    //               </button>

    //               <span className="text-sm text-slate-400">
    //                 Page {currentPage} of {totalPages}
    //               </span>

    //               <button
    //                 disabled={currentPage === totalPages}
    //                 onClick={() =>
    //                   setCurrentPage((prev) => prev + 1)
    //                 }
    //                 className="px-3 py-1.5 text-sm rounded-lg border border-slate-700 bg-slate-800 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-700 transition-colors"
    //               >
    //                 Next
    //               </button>
    //             </div>
    //           </div>
    //         )}
    //       </div>
    //     </div>

    //     {/* Right panel */}
    //     <div className="w-96 flex-shrink-0 bg-slate-900">
    //       {selected ? (
    //         <TransactionDetail
    //           key={selected.id}
    //           transaction={selected}
    //           onClose={() => setSelectedId(null)}
    //           onUpdated={handleUpdated}
    //           onProcessingChange={handleProcessingChange}
    //         />
    //       ) : (
    //         <div className="flex flex-col items-center justify-center h-full text-slate-600">
    //           <svg
    //             className="w-12 h-12 mb-3 opacity-30"
    //             fill="none"
    //             viewBox="0 0 24 24"
    //             stroke="currentColor"
    //           >
    //             <path
    //               strokeLinecap="round"
    //               strokeLinejoin="round"
    //               strokeWidth={1.5}
    //               d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5"
    //             />
    //           </svg>

    //           <p className="text-sm">
    //             Select a transaction to inspect
    //           </p>
    //         </div>
    //       )}
    //     </div>
    //   </div>
    // </div>

    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      {/* Top bar */}
      <header className="border-b border-slate-800 px-4 sm:px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <svg
              className="w-4 h-4 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
              />
            </svg>
          </div>

          <div>
            <h1 className="text-base font-semibold text-slate-100">
              Payment Ops Inbox
            </h1>

            <p className="text-xs text-slate-500">
              {transactions.length} transactions
            </p>
          </div>
        </div>
      </header>

      <div className="flex h-[calc(100vh-65px)]">
        {/* Left panel */}
        <div className="flex-1 flex flex-col min-w-0 border-r border-slate-800">
          {/* Filters */}
          <div className="p-4 border-b border-slate-800 space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              {/* Search */}
              <div className="relative flex-1">
                <svg
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>

                <input
                  type="text"
                  placeholder="Search by ID or customer name…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>

              {/* Sort */}
              <select
                value={sortKey}
                onChange={(e) =>
                  setSortKey(e.target.value as SortKey)
                }
                className="w-full sm:w-auto bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-indigo-500"
              >
                <option value="newest">Newest first</option>
                <option value="risk">Highest risk</option>
              </select>
            </div>

            {/* Status tabs */}
            <div className="flex gap-1.5 flex-wrap">
              {STATUS_OPTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`px-3 py-1 rounded-full text-xs font-medium capitalize transition-colors whitespace-nowrap ${
                    statusFilter === s
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                  }`}
                >
                  {s}{" "}
                  {counts[s] !== undefined
                    ? `(${counts[s]})`
                    : ""}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="flex-1 overflow-y-auto">
            <TransactionList
              transactions={paginatedTransactions}
              selectedId={selectedId}
              onSelect={(t) => setSelectedId(t.id)}
              processingIds={processingIds}
            />

            {/* Pagination */}
            {filtered.length > 0 && (
              <div className="px-4 py-3 mb-2 flex flex-col sm:flex-row gap-3 sm:gap-0 items-start sm:items-center justify-between">
                <p className="text-xs text-slate-500">
                  Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1}
                  {" - "}
                  {Math.min(
                    currentPage * ITEMS_PER_PAGE,
                    filtered.length
                  )}{" "}
                  of {filtered.length}
                </p>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    disabled={currentPage === 1}
                    onClick={() =>
                      setCurrentPage((prev) => prev - 1)
                    }
                    className="flex-1 sm:flex-none px-3 py-1.5 text-sm rounded-lg border border-slate-700 bg-slate-800 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-700 transition-colors"
                  >
                    Previous
                  </button>

                  <span className="text-sm text-slate-400 whitespace-nowrap">
                    Page {currentPage} of {totalPages}
                  </span>

                  <button
                    disabled={currentPage === totalPages}
                    onClick={() =>
                      setCurrentPage((prev) => prev + 1)
                    }
                    className="flex-1 sm:flex-none px-3 py-1.5 text-sm rounded-lg border border-slate-700 bg-slate-800 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-700 transition-colors"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Mobile / Tablet overlay backdrop */}
        {selected && (
          <div
            className="lg:hidden fixed inset-0 bg-black/50 z-40"
            onClick={() => setSelectedId(null)}
          />
        )}

        {/* Right panel */}
        <div
          className={`
            bg-slate-900 border-slate-800 z-50 transition-all duration-300

            fixed top-0 right-0 h-full w-full
            sm:w-[420px]

            lg:static lg:h-auto lg:w-96 lg:flex-shrink-0
            lg:border-l lg:border-t-0

            ${
              selected
                ? "translate-x-0"
                : "translate-x-full lg:translate-x-0"
            }
          `}
        >
          {selected ? (
            <TransactionDetail
              key={selected.id}
              transaction={selected}
              onClose={() => setSelectedId(null)}
              onUpdated={handleUpdated}
              onProcessingChange={handleProcessingChange}
            />
          ) : (
            <div className="hidden lg:flex flex-col items-center justify-center h-full text-slate-600">
              <svg
                className="w-12 h-12 mb-3 opacity-30"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5"
                />
              </svg>

              <p className="text-sm">
                Select a transaction to inspect
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}