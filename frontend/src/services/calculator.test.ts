import { afterEach, describe, expect, it, vi } from "vitest";
import { calculate, type Operation } from "./calculator";

afterEach(() => vi.unstubAllGlobals());

describe("calculate", () => {
  it.each<Operation>(["add", "subtract", "multiply", "divide", "power", "percentage"])(
    "sends the %s operation and returns the API result",
    async (operation) => {
      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ result: 7 }),
      });
      vi.stubGlobal("fetch", fetchMock);

      await expect(calculate(operation, 10, 3)).resolves.toBe(7);
      expect(fetchMock).toHaveBeenCalledWith("/api/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ operation, a: 10, b: 3 }),
      });
    },
  );

  it("sends the second operand for square root", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ result: 3 }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(calculate("sqrt", 9, 0)).resolves.toBe(3);
    expect(fetchMock.mock.calls[0][1]?.body).toBe(
      JSON.stringify({ operation: "sqrt", a: 9, b: 0 }),
    );
  });

  it("uses the API error message for unsuccessful responses", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        json: async () => ({ error: "division by zero" }),
      }),
    );

    await expect(calculate("divide", 5, 0)).rejects.toThrow(
      "division by zero",
    );
  });

  it("uses a fallback when an unsuccessful response has no error message", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: false, json: async () => ({}) }),
    );

    await expect(calculate("add", 1, 2)).rejects.toThrow(
      "No se pudo realizar el cálculo.",
    );
  });

  it("propagates network errors", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));

    await expect(calculate("add", 1, 2)).rejects.toThrow("offline");
  });
});
