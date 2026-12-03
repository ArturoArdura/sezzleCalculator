// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import App from "./App";
import { calculate } from "./services/calculator";

vi.mock("./services/calculator", () => ({ calculate: vi.fn() }));
const api = vi.mocked(calculate);

afterEach(() => {
  cleanup();
  api.mockReset();
  vi.unstubAllGlobals();
});

function press(...keys: string[]) {
  for (const name of keys) {
    fireEvent.click(screen.getByRole("button", { name }));
  }
}

it.each([
  ["+", "add", 10], ["−", "subtract", 6], ["×", "multiply", 16],
  ["÷", "divide", 4], ["xʸ", "power", 64], ["%", "percentage", 0.16],
] as const)("sends the operands for %s and displays the API result", async (key, operation, result) => {
  api.mockResolvedValue(result);
  render(<App />);
  press("8", key, "2", "=");
  expect(api).toHaveBeenCalledWith(operation, 8, 2);
  await screen.findByText(String(result), { selector: "output" });
  expect(screen.getByRole("complementary").textContent).toContain(String(result));
});

it("replaces an operator, then chains the intermediate result", async () => {
  api.mockResolvedValueOnce(6).mockResolvedValueOnce(10);
  render(<App />);
  press("2", "+", "×", "3", "+");
  await screen.findByText("2 × 3 = 6 +");
  press("4", "=");
  await screen.findByText("10", { selector: "output" });
  expect(api.mock.calls).toEqual([["multiply", 2, 3], ["add", 6, 4]]);
});

it("handles signed decimals, repeated decimal points and an incomplete expression", async () => {
  render(<App />);
  press("=", "1", "Cambiar signo", "Cambiar signo", "+", "Cambiar signo", "0", ".", ".", "5");
  expect(screen.getByRole("status").textContent).toBe("-0.5");
  expect(api).not.toHaveBeenCalled();
  api.mockResolvedValue(0.5);
  press("=");
  await screen.findByText("0.5", { selector: "output" });
  expect(api).toHaveBeenCalledWith("add", 1, -0.5);
});

it("blocks input during a square root request and starts fresh after the result", async () => {
  let finish!: (result: number) => void;
  api.mockReturnValue(new Promise(resolve => { finish = resolve; }));
  render(<App />);
  press("9", "√");
  expect(screen.getByRole("region", { name: "Calculadora" }).getAttribute("aria-busy")).toBe("true");
  expect((screen.getByRole("button", { name: "9" }) as HTMLButtonElement).disabled).toBe(true);
  expect(api).toHaveBeenCalledWith("sqrt", 9, 0);
  finish(3);
  await screen.findByText("3", { selector: "output" });
  press(".", "5");
  expect(screen.getByRole("status").textContent).toBe("0.5");
});

it("explains division by zero and clears the failed operation with AC", async () => {
  api.mockRejectedValue(new Error("division by zero"));
  render(<App />);
  press("1", "÷", "0", "=");
  expect((await screen.findByRole("alert")).textContent).toMatch(/dividir entre cero/);
  press("AC", "=");
  expect(screen.queryByRole("alert")).toBeNull();
  expect(screen.getByRole("status").textContent).toBe("0");
  expect(api).toHaveBeenCalledTimes(1);
});

it("varies repeated guide prompts and respects the voice toggle", () => {
  const speak = vi.fn();
  vi.stubGlobal("speechSynthesis", { speak, cancel: vi.fn() });
  vi.stubGlobal("SpeechSynthesisUtterance", class { constructor(public text: string) {} });
  render(<App />);
  press("AC");
  const first = screen.getByRole("complementary").querySelector("p")!.textContent;
  press("AC");
  const second = screen.getByRole("complementary").querySelector("p")!.textContent;
  expect(second).not.toBe(first);
  expect(speak).toHaveBeenLastCalledWith(expect.objectContaining({ text: second, lang: "en-US" }));
  speak.mockClear();
  press("Voice on", "7");
  expect(speak).not.toHaveBeenCalled();
});

it("keeps a pending operation after taking the square root of its second operand", async () => {
  api.mockResolvedValueOnce(3).mockResolvedValueOnce(5);
  render(<App />);
  press("2", "+", "9", "√");
  expect(api).toHaveBeenCalledWith("sqrt", 9, 0);
  await screen.findByText("3", { selector: "output" });
  expect(screen.getByText("√9 =").textContent).toBe("√9 =");
  press("=");
  await screen.findByText("5", { selector: "output" });
  expect(api.mock.calls).toEqual([["sqrt", 9, 0], ["add", 2, 3]]);
});
