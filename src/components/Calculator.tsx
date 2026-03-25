"use client";

import { useState, useCallback } from "react";

type ButtonVariant = "number" | "operator" | "equals" | "clear" | "special";

interface CalcButton {
  label: string;
  value: string;
  variant: ButtonVariant;
  span?: number;
}

const BUTTONS: CalcButton[] = [
  { label: "AC", value: "AC", variant: "clear" },
  { label: "+/-", value: "±", variant: "special" },
  { label: "%", value: "%", variant: "special" },
  { label: "÷", value: "/", variant: "operator" },

  { label: "7", value: "7", variant: "number" },
  { label: "8", value: "8", variant: "number" },
  { label: "9", value: "9", variant: "number" },
  { label: "×", value: "*", variant: "operator" },

  { label: "4", value: "4", variant: "number" },
  { label: "5", value: "5", variant: "number" },
  { label: "6", value: "6", variant: "number" },
  { label: "−", value: "-", variant: "operator" },

  { label: "1", value: "1", variant: "number" },
  { label: "2", value: "2", variant: "number" },
  { label: "3", value: "3", variant: "number" },
  { label: "+", value: "+", variant: "operator" },

  { label: "0", value: "0", variant: "number", span: 2 },
  { label: ".", value: ".", variant: "number" },
  { label: "=", value: "=", variant: "equals" },
];

const VARIANT_STYLES: Record<ButtonVariant, string> = {
  number:
    "bg-white/10 hover:bg-white/20 text-white border border-white/10 hover:border-white/30 shadow-inner",
  operator:
    "bg-violet-500/80 hover:bg-violet-400/90 text-white border border-violet-400/40 shadow-violet-500/30 shadow-lg",
  equals:
    "bg-gradient-to-br from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white border border-cyan-400/40 shadow-cyan-500/40 shadow-lg",
  clear:
    "bg-rose-500/80 hover:bg-rose-400/90 text-white border border-rose-400/40 shadow-rose-500/30 shadow-lg",
  special:
    "bg-white/10 hover:bg-white/20 text-cyan-300 border border-white/10 hover:border-cyan-400/40",
};

function formatDisplay(value: string): string {
  if (value.length > 12) return parseFloat(value).toExponential(5);
  return value;
}

export default function Calculator() {
  const [display, setDisplay] = useState("0");
  const [expression, setExpression] = useState("");
  const [operator, setOperator] = useState<string | null>(null);
  const [operand, setOperand] = useState<string | null>(null);
  const [waitingForNext, setWaitingForNext] = useState(false);
  const [justEvaluated, setJustEvaluated] = useState(false);

  const calculate = useCallback(
    (a: number, op: string, b: number): number => {
      switch (op) {
        case "+":
          return a + b;
        case "-":
          return a - b;
        case "*":
          return a * b;
        case "/":
          return b !== 0 ? a / b : NaN;
        default:
          return b;
      }
    },
    []
  );

  const handleButton = useCallback(
    (value: string) => {
      if (value === "AC") {
        setDisplay("0");
        setExpression("");
        setOperator(null);
        setOperand(null);
        setWaitingForNext(false);
        setJustEvaluated(false);
        return;
      }

      if (value === "±") {
        setDisplay((d) => (d.startsWith("-") ? d.slice(1) : "-" + d));
        return;
      }

      if (value === "%") {
        setDisplay((d) => String(parseFloat(d) / 100));
        return;
      }

      if (["+", "-", "*", "/"].includes(value)) {
        const current = parseFloat(display);
        if (operator && !waitingForNext && !justEvaluated) {
          const result = calculate(parseFloat(operand!), operator, current);
          const resultStr = String(result);
          setDisplay(resultStr);
          setOperand(resultStr);
          setExpression(`${resultStr} ${value}`);
        } else {
          setOperand(display);
          setExpression(`${display} ${value}`);
        }
        setOperator(value);
        setWaitingForNext(true);
        setJustEvaluated(false);
        return;
      }

      if (value === "=") {
        if (!operator || !operand) return;
        const result = calculate(parseFloat(operand), operator, parseFloat(display));
        const resultStr = isNaN(result) ? "Error" : String(result);
        setExpression(`${operand} ${operator} ${display} =`);
        setDisplay(resultStr);
        setOperand(null);
        setOperator(null);
        setWaitingForNext(false);
        setJustEvaluated(true);
        return;
      }

      // Digit or dot
      if (waitingForNext || justEvaluated) {
        setDisplay(value === "." ? "0." : value);
        setWaitingForNext(false);
        setJustEvaluated(false);
      } else {
        setDisplay((d) => {
          if (value === "." && d.includes(".")) return d;
          if (d === "0" && value !== ".") return value;
          return d + value;
        });
      }
    },
    [display, operator, operand, waitingForNext, justEvaluated, calculate]
  );

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#0a0a1a]">
      {/* Ambient glow blobs */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-violet-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />

      <div
        className="relative z-10 w-80 rounded-3xl overflow-hidden"
        style={{
          background:
            "linear-gradient(145deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%)",
          boxShadow:
            "0 25px 60px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.12)",
          backdropFilter: "blur(24px)",
          border: "1px solid rgba(255,255,255,0.10)",
        }}
      >
        {/* Display */}
        <div className="px-6 pt-8 pb-4 text-right select-none">
          {/* Expression history */}
          <p className="text-white/40 text-sm h-5 truncate tracking-wide font-light">
            {expression || "\u00a0"}
          </p>

          {/* Main display */}
          <p
            className="text-white font-thin mt-1 leading-none tracking-tight truncate"
            style={{
              fontSize:
                display.length > 9
                  ? "2rem"
                  : display.length > 6
                  ? "2.75rem"
                  : "3.5rem",
              textShadow: "0 0 24px rgba(139,92,246,0.6)",
            }}
          >
            {formatDisplay(display)}
          </p>
        </div>

        {/* Divider */}
        <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent mx-6 mb-4" />

        {/* Buttons grid */}
        <div className="grid grid-cols-4 gap-3 px-4 pb-6">
          {BUTTONS.map((btn) => (
            <button
              key={btn.label}
              onClick={() => handleButton(btn.value)}
              className={[
                "rounded-2xl text-lg font-medium transition-all duration-150 active:scale-95 cursor-pointer select-none",
                "h-16 flex items-center justify-center",
                btn.span === 2 ? "col-span-2" : "",
                VARIANT_STYLES[btn.variant],
              ].join(" ")}
              style={{
                fontFamily: "'SF Pro Display', 'Inter', system-ui, sans-serif",
              }}
            >
              {btn.label}
            </button>
          ))}
        </div>

        {/* Bottom label */}
        <p className="text-center text-white/20 text-xs pb-4 tracking-widest uppercase">
          Kilo Calc
        </p>
      </div>
    </div>
  );
}
