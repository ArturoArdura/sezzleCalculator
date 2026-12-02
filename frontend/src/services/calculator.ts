export type Operation =
  | "add"
  | "subtract"
  | "multiply"
  | "divide"
  | "power"
  | "sqrt"
  | "percentage";

interface CalculateResponse {
  result: number;
}

interface ErrorResponse {
  error?: string;
}

export async function calculate(
  operation: Operation,
  a: number,
  b: number,
): Promise<number> {
  const response = await fetch("/api/calculate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
        body: JSON.stringify(operation === "sqrt" ? { operation, a } : { operation, a, b }),
  });

  const payload = (await response.json()) as CalculateResponse & ErrorResponse;

  if (!response.ok) {
    throw new Error(payload.error ?? "No se pudo realizar el cálculo.");
  }

  return payload.result;
}
