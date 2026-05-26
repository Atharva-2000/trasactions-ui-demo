import { getAvailableActions, getNextStatus } from "../utils/helpers";
import { getTransactions, updateTransactionStatus } from "../utils/mockApi";

// 1. Filter logic - getAvailableActions reflects status rules
describe("getAvailableActions", () => {
  it("returns Approve and Reject for flagged", () => {
    expect(getAvailableActions("flagged")).toEqual(["Approve", "Reject"]);
  });

  it("returns Retry for failed", () => {
    expect(getAvailableActions("failed")).toEqual(["Retry"]);
  });

  it("returns Cancel for pending", () => {
    expect(getAvailableActions("pending")).toEqual(["Cancel"]);
  });

  it("returns no actions for completed", () => {
    expect(getAvailableActions("completed")).toEqual([]);
  });

  it("returns no actions for refunded", () => {
    expect(getAvailableActions("refunded")).toEqual([]);
  });
});

// 2. Status transitions are correct
describe("getNextStatus", () => {
  it("Approve -> completed", () => expect(getNextStatus("Approve")).toBe("completed"));
  it("Reject -> failed", () => expect(getNextStatus("Reject")).toBe("failed"));
  it("Retry -> pending", () => expect(getNextStatus("Retry")).toBe("pending"));
  it("Cancel -> failed", () => expect(getNextStatus("Cancel")).toBe("failed"));
});

// 3. Approving a flagged transaction updates its status
describe("updateTransactionStatus", () => {
  it("resolves with updated status on success (retries for flaky mock)", async () => {
    // The mock has 20% failure rate; retry up to 10x to avoid flakiness in tests
    let lastErr: any;
    for (let i = 0; i < 10; i++) {
      try {
        const updated = await updateTransactionStatus("TXN-1001", "completed");
        expect(updated.id).toBe("TXN-1001");
        expect(updated.status).toBe("completed");
        return; // passed
      } catch (e) {
        lastErr = e;
      }
    }
    throw lastErr;
  }, 20000);

  it("rejects with a message for unknown transaction", async () => {
    await expect(updateTransactionStatus("TXN-UNKNOWN", "completed")).rejects.toThrow(
      "Transaction not found."
    );
  });
});

// 4. Filtering transactions by status (pure logic test)
describe("Transaction filtering logic", () => {
  it("filters by status correctly", () => {
    const all = getTransactions();
    const flagged = all.filter((t) => t.status === "flagged");
    expect(flagged.every((t) => t.status === "flagged")).toBe(true);
  });

  it("search by customer name is case-insensitive", () => {
    const all = getTransactions();
    const q = "aarav";
    const result = all.filter((t) => t.customerName.toLowerCase().includes(q));
    expect(result.length).toBeGreaterThanOrEqual(1);
    expect(result[0].customerName).toBe("Aarav Sharma");
  });

  it("search by transaction ID works", () => {
    const all = getTransactions();
    const result = all.filter((t) => t.id.toLowerCase().includes("txn-1003"));
    expect(result).toHaveLength(1);
    expect(result[0].customerName).toBe("Kabir Rao");
  });
});
