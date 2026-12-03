import { useRef, useState } from "react";
import { CyborgGuide } from "./CyborgGuide";
import { calculate, type Operation } from "./services/calculator";

const keys = [
  { label: "AC", kind: "utility" },
  { label: "+/−", kind: "utility" },
  { label: "√", kind: "operator" },
  { label: "÷", kind: "operator" },

  { label: "7", kind: "number" },
  { label: "8", kind: "number" },
  { label: "9", kind: "number" },
  { label: "×", kind: "operator" },

  { label: "4", kind: "number" },
  { label: "5", kind: "number" },
  { label: "6", kind: "number" },
  { label: "−", kind: "operator" },

  { label: "1", kind: "number" },
  { label: "2", kind: "number" },
  { label: "3", kind: "number" },
  { label: "+", kind: "operator" },

  { label: "0", kind: "number" },
  { label: ".", kind: "number" },
  { label: "xʸ", kind: "operator" },
  { label: "%", kind: "operator" },
  { label: "=", kind: "equals" },
];

const operationByKey: Record<string, Operation> = {
  "+": "add",
  "−": "subtract",
  "×": "multiply",
  "÷": "divide",
  "xʸ": "power",
  "%": "percentage",
};

const symbolByOperation: Record<Operation, string> = {
  add: "+",
  subtract: "−",
  multiply: "×",
  divide: "÷",
  power: "^",
  percentage: "%",
  sqrt: "√",
};

function formatNumber(value: number) {
  return Number(value.toPrecision(12)).toString();
}

function getErrorMessage(message: string) {
  if (message === "division by zero") {
    return "No se puede dividir entre cero.";
  }
  if (message === "unknown operation") {
    return "No reconocemos esa operación.";
  }
  if (message === "numbers and results must be finite") {
    return "El resultado está fuera del rango permitido.";
  }
  if (message === "square root of a negative number") {
    return "No se puede calcular la raíz cuadrada de un número negativo.";
  }
  return "No se pudo conectar con la calculadora. Revisa que la API esté activa.";
}

const dialogue = {
  greeting: ["Systems online. Give me a number.", "There you are. Pick a number.", "I've warmed up the circuits. Your move."],
  AC: ["Clean slate. What's first?", "Gone. Our little secret.", "Back to zero. I like a fresh start."],
  "÷": ["What are we dividing by?", "Time to split it. Give me the divisor.", "I'll cut it down to size. By how much?"],
  "×": ["How many times over?", "Let's multiply. What's the other number?", "Making copies? Give me the multiplier."],
  "+": ["What are we adding?", "Room for one more. How much?", "I'll keep the total. Give me the next number."],
  "−": ["How much should I take away?", "Time for a little subtraction. How much?", "What are we knocking off the total?"],
  "xʸ": ["To what power?", "Give me the exponent.", "How high a power are we talking?"],
  "%": ["What percentage do you want?", "Name your cut. What percent?", "I'll take a slice. Give me the percentage."],
  "√": ["There's your square root.", "Root extracted. Take a look.", "Got to the root of it."],
  "+/−": ["Sign flipped.", "Switched sides.", "A change of sign. How rebellious."],
  "=": ["A little early for the grand reveal.", "Finish the operation and I'll give you the answer.", "I'm missing part of the calculation."],
  error: ["That didn't work. Check the display.", "A snag. The display has the details.", "Hold it. Take a look at the error."],
  success: ["There it is. {result}.", "{result}. Just as I calculated.", "The numbers have spoken. {result}.", "My verdict? {result}."],
  firstNumber: ["Pick an operation when you're ready.", "Add, subtract… your call.", "What shall we do with that number?"],
  nextNumber: ["Hit equals when you're ready.", "Ready for the verdict? Press equals.", "Equals will finish the job."],
  processing: ["Thinking.", "Give me a moment.", "Running the numbers."],
};

type Cue = keyof typeof dialogue;

function App() {
  const [display, setDisplay] = useState("0");
  const [firstOperand, setFirstOperand] = useState<number | null>(null);
  const [operator, setOperator] = useState<Operation | null>(null);
  const [expression, setExpression] = useState("");
  const [isStartingNewNumber, setIsStartingNewNumber] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);
  const [error, setError] = useState("");
  const [clearPulse, setClearPulse] = useState(false);

  const lastChoice = useRef(new Map<Cue, number>());
  const [processingLine, setProcessingLine] = useState("");
  const [guide, setGuide] = useState(() => ({
    action: "", sequence: 0, cue: "greeting" as Cue,
    line: dialogue.greeting[Math.floor(Math.random() * dialogue.greeting.length)],
  }));

  function chooseLine(cue: Cue) {
    const options = dialogue[cue];
    const last = lastChoice.current.get(cue);
    const offset = Math.floor(Math.random() * (options.length - (last === undefined ? 0 : 1)));
    const index = last === undefined ? offset : (last + 1 + offset) % options.length;
    lastChoice.current.set(cue, index);
    return options[index];
  }

  function reactTo(action: string) {
    const enteringNumber = /^[0-9.]$/.test(action);
    const cue = enteringNumber ? (operator ? "nextNumber" : "firstNumber") : action as Cue;
    // Let the guide finish the prompt while the user types the rest of a number.
    const line = enteringNumber && guide.cue === cue ? guide.line : chooseLine(cue);
    setGuide(previous => ({ action, cue, line, sequence: previous.sequence + 1 }));
  }

  function clearCalculator() {
    setClearPulse(false);
    requestAnimationFrame(() => setClearPulse(true));
    setDisplay("0");
    setFirstOperand(null);
    setOperator(null);
    setExpression("");
    setIsStartingNewNumber(false);
    setError("");
  }

  async function runCalculation(
    selectedOperation: Operation,
    a: number,
    b: number,
  ) {
    setProcessingLine(chooseLine("processing"));
    setIsCalculating(true);
    setError("");

    try {
      return await calculate(selectedOperation, a, b);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "";
      setError(getErrorMessage(message));
      reactTo("error");
      return null;
    } finally {
      setIsCalculating(false);
    }
  }

  async function handleKeyPress(key: string) {
    if (isCalculating) return;
    reactTo(key);

    if (key === "AC") {
      clearCalculator();
      return;
    }

    if (key in operationByKey) {
      const nextOperator = operationByKey[key];
      setError("");

      if (firstOperand === null) {
        const value = Number(display);
        setFirstOperand(value);
        setOperator(nextOperator);
        setExpression(`${display} ${key}`);
        setDisplay("0");
        setIsStartingNewNumber(true);
        return;
      }

      if (isStartingNewNumber) {
        setOperator(nextOperator);
        setExpression(`${formatNumber(firstOperand)} ${key}`);
        return;
      }

      if (operator) {
        const secondOperand = Number(display);
        const result = await runCalculation(operator, firstOperand, secondOperand);
        if (result === null) return;

        const formattedResult = formatNumber(result);
        setFirstOperand(result);
        setOperator(nextOperator);
        setDisplay("0");
        setIsStartingNewNumber(true);
        setExpression(
          `${formatNumber(firstOperand)} ${symbolByOperation[operator]} ${display} = ${formattedResult} ${key}`,
        );
      }
      return;
    }

    if (key === "√") {
      const value = Number(display);
      const result = await runCalculation("sqrt", value, 0);
      if (result !== null) {
        const formattedResult = formatNumber(result);
        setExpression(`√${display} =`);
        setDisplay(formattedResult);
        setIsStartingNewNumber(true);
        if (firstOperand === null || operator === null) {
          setFirstOperand(null);
          setOperator(null);
        }
      }
      return;
    }

    if (key === "=") {
      if (firstOperand === null || operator === null || (isStartingNewNumber && display === "0")) return;

      const secondOperand = Number(display);
      const result = await runCalculation(operator, firstOperand, secondOperand);
      if (result === null) return;

      reactTo("success");
      setExpression(
        `${formatNumber(firstOperand)} ${symbolByOperation[operator]} ${display} =`,
      );
      setDisplay(formatNumber(result));
      setFirstOperand(null);
      setOperator(null);
      setIsStartingNewNumber(true);
      return;
    }

    setError("");

    if (key === "+/−") {
      if (isStartingNewNumber) {
        setDisplay("-0");
        setIsStartingNewNumber(false);
        return;
      }

      setDisplay((current) =>
        current.startsWith("-") ? current.slice(1) : `-${current}`,
      );
      return;
    }

    if (key === ".") {
      if (isStartingNewNumber) {
        setDisplay("0.");
        setIsStartingNewNumber(false);
      } else {
        setDisplay((current) =>
          current.includes(".") ? current : `${current}.`,
        );
      }
      return;
    }

    if (!/^\d$/.test(key)) return;

    if (isStartingNewNumber) {
      setDisplay(key);
      setIsStartingNewNumber(false);
      return;
    }

    setDisplay((current) => {
      if (current === "0") return key;
      if (current === "-0") return `-${key}`;
      if (current.replace("-", "").length >= 12) return current;
      return current + key;
    });
  }

  const line = isCalculating ? processingLine : guide.line.replace("{result}", display);

  return (
    <main className="page">
      <div className="station">
        <CyborgGuide {...guide} line={line} />
        <section
          className="calculator"
          aria-label="Calculadora"
          aria-busy={isCalculating}
        >
          {clearPulse && (
            <span
              className="calculator__clear-pulse"
              aria-hidden="true"
              onAnimationEnd={() => setClearPulse(false)}
            />
          )}
          <header className="calculator__header">
            <div>
              <h1>Calcubug</h1>
            </div>
          </header>

          <section className="calculator__display" aria-label="Pantalla">
            {(isCalculating || expression) && (
              <p className="calculator__expression">
                {isCalculating ? "Calculando…" : expression}
              </p>
            )}
            <output key={display} className="calculator__result" aria-live="polite">
              {display}
            </output>
            {error && (
              <p className="calculator__error" role="alert">
                {error}
              </p>
            )}
          </section>

          <div className="calculator__keys" aria-label="Teclado">
            {keys.map((key) => (
              <button
                className={`key key--${key.kind}`}
                key={key.label}
                type="button"
                aria-label={key.label === "+/−" ? "Cambiar signo" : key.label}
                disabled={isCalculating}
                onClick={() => void handleKeyPress(key.label)}
              >
                {key.label}
              </button>
            ))}
          </div>

          <footer className="calculator__footer">
          </footer>
        </section>
      </div>
    </main>
  );
}

export default App;
