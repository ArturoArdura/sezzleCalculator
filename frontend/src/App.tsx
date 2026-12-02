const keys = [
  { label: "AC", kind: "utility" },
  { label: "+/−", kind: "utility" },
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
  { label: "=", kind: "equals" },
];

function App() {
  return (
    <main className="page">
      <section className="calculator" aria-label="Calculadora">
        <header className="calculator__header">
          <span className="calculator__mascot" aria-hidden="true">
            ✨
          </span>
          <div>
            <p className="calculator__eyebrow">Una cuenta a la vez</p>
            <h1>Calcubichito</h1>
          </div>
        </header>

        <section className="calculator__display" aria-label="Pantalla">
          <p className="calculator__expression">¡Listo para calcular!</p>
          <output className="calculator__result" aria-live="polite">
            0
          </output>
        </section>

        <div className="calculator__keys" aria-label="Teclado">
          {keys.map((key) => (
            <button
              className={`key key--${key.kind}`}
              key={key.label}
              type="button"
              aria-label={key.label}
            >
              {key.label}
            </button>
          ))}
        </div>

        <footer className="calculator__footer">
          Hecha para cuentas pequeñas y grandes sonrisas
        </footer>
      </section>
    </main>
  );
}

export default App;