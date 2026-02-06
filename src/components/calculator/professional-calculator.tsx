"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import {
  tvmCalculateFV,
  tvmCalculatePV,
  tvmCalculatePMT,
  tvmCalculateN,
  tvmCalculateIY,
  calculateNPV,
  calculateIRR,
  nominalToEffective,
  effectiveToNominal,
  daysBetweenActual,
  daysBetween360,
  calculateBondPrice,
  calculateBondYTM,
} from "@/lib/calculations"

type CalcMode = "normal" | "tvm" | "cf" | "amort" | "bond" | "date" | "iconv" | "stat"
type SecondFunction = boolean

interface CalculatorState {
  display: string
  memory: number
  n: number
  iy: number
  pv: number
  pmt: number
  fv: number
  py: number  // Payments per year
  cy: number  // Compounding periods per year
  bgn: boolean  // Begin mode
  cashFlows: number[]
  cfIndex: number
  currentInput: string
  lastKey: string
  mode: CalcMode
  second: SecondFunction
  compute: boolean
  error: boolean
}

const initialState: CalculatorState = {
  display: "0.00",
  memory: 0,
  n: 0,
  iy: 0,
  pv: 0,
  pmt: 0,
  fv: 0,
  py: 12,
  cy: 12,
  bgn: false,
  cashFlows: [0],
  cfIndex: 0,
  currentInput: "",
  lastKey: "",
  mode: "normal",
  second: false,
  compute: false,
  error: false,
}

interface ButtonConfig {
  label: string
  secondLabel?: string
  color: "orange" | "yellow" | "beige" | "coral" | "gray"
  wide?: boolean
  action: string
}

const buttonLayout: ButtonConfig[][] = [
  [
    { label: "CPT", secondLabel: "QUIT", color: "orange", action: "cpt" },
    { label: "ENTER", secondLabel: "SET", color: "orange", action: "enter" },
    { label: "↑", secondLabel: "DEL", color: "beige", action: "up" },
    { label: "↓", secondLabel: "INS", color: "beige", action: "down" },
    { label: "🔑", color: "orange", action: "on" },
  ],
  [
    { label: "2ND", secondLabel: "xP/Y", color: "yellow", action: "2nd" },
    { label: "CF", secondLabel: "P/Y", color: "yellow", action: "cf" },
    { label: "NPV", secondLabel: "AMORT", color: "yellow", action: "npv" },
    { label: "IRR", secondLabel: "BGN", color: "yellow", action: "irr" },
    { label: "→", secondLabel: "CLR TVM", color: "orange", action: "backspace" },
  ],
  [
    { label: "N", secondLabel: "xP/Y", color: "coral", action: "n" },
    { label: "I/Y", color: "coral", action: "iy" },
    { label: "PV", color: "coral", action: "pv" },
    { label: "PMT", color: "coral", action: "pmt" },
    { label: "FV", secondLabel: "RAND", color: "coral", action: "fv" },
  ],
  [
    { label: "%", secondLabel: "K", color: "beige", action: "percent" },
    { label: "√x", secondLabel: "SIN", color: "beige", action: "sqrt" },
    { label: "x²", secondLabel: "COS", color: "beige", action: "square" },
    { label: "1/x", secondLabel: "TAN", color: "beige", action: "reciprocal" },
    { label: "÷", secondLabel: "x!", color: "gray", action: "divide" },
  ],
  [
    { label: "INV", secondLabel: "HYP", color: "beige", action: "inv" },
    { label: "(", secondLabel: "DATA", color: "beige", action: "lparen" },
    { label: ")", secondLabel: "STAT", color: "beige", action: "rparen" },
    { label: "yˣ", secondLabel: "BOND", color: "coral", action: "power" },
    { label: "×", secondLabel: "nPr", color: "gray", action: "multiply" },
  ],
  [
    { label: "LN", secondLabel: "eˣ", color: "coral", action: "ln" },
    { label: "7", secondLabel: "ROUND", color: "beige", action: "7" },
    { label: "8", secondLabel: "DEPR", color: "beige", action: "8" },
    { label: "9", secondLabel: "Δ%", color: "beige", action: "9" },
    { label: "−", secondLabel: "nCr", color: "gray", action: "subtract" },
  ],
  [
    { label: "STO", color: "coral", action: "sto" },
    { label: "4", secondLabel: "DATE", color: "beige", action: "4" },
    { label: "5", secondLabel: "ICONV", color: "beige", action: "5" },
    { label: "6", secondLabel: "PROFIT", color: "beige", action: "6" },
    { label: "+", secondLabel: "ANS", color: "gray", action: "add" },
  ],
  [
    { label: "RCL", secondLabel: "CLR WORK", color: "coral", action: "rcl" },
    { label: "1", secondLabel: "MEM", color: "beige", action: "1" },
    { label: "2", secondLabel: "FORMAT", color: "beige", action: "2" },
    { label: "3", secondLabel: "RESET", color: "beige", action: "3" },
    { label: "=", color: "coral", action: "equals" },
  ],
  [
    { label: "CE/C", color: "coral", action: "clear" },
    { label: "0", color: "beige", action: "0" },
    { label: ".", color: "beige", action: "decimal" },
    { label: "+/−", color: "beige", action: "negate" },
    { label: "↻", color: "orange", action: "reset" },
  ],
]

const colorClasses = {
  orange: "bg-[#E07B4C] hover:bg-[#C86A3E] text-white shadow-md",
  yellow: "bg-[#E8C86B] hover:bg-[#D4B55A] text-gray-800 shadow-md",
  beige: "bg-[#F5F0E1] hover:bg-[#E8E3D4] text-gray-800 shadow-md border border-gray-200",
  coral: "bg-[#E8A07B] hover:bg-[#D4906B] text-gray-800 shadow-md",
  gray: "bg-[#C4B8A8] hover:bg-[#B5A999] text-gray-800 shadow-md",
}

export function ProfessionalCalculator() {
  const [state, setState] = React.useState<CalculatorState>(initialState)
  const [pendingOp, setPendingOp] = React.useState<string | null>(null)
  const [operand, setOperand] = React.useState<number>(0)
  const [indicators, setIndicators] = React.useState({
    "2ND": false,
    "INV": false,
    "HYP": false,
    "COMPUTE": false,
    "ENTER": false,
    "SET": false,
    "DEL": false,
    "INS": false,
    "END": true,
    "BGN": false,
    "RAD": false,
  })

  const formatDisplay = (value: number): string => {
    if (Math.abs(value) >= 1e10 || (Math.abs(value) < 0.0001 && value !== 0)) {
      return value.toExponential(4)
    }
    return value.toFixed(2)
  }

  const getCurrentValue = (): number => {
    if (state.currentInput) {
      return parseFloat(state.currentInput) || 0
    }
    return parseFloat(state.display) || 0
  }

  const handleButton = (action: string) => {
    const isSecond = state.second

    // 处理 2ND 键
    if (action === "2nd") {
      setState(prev => ({ ...prev, second: !prev.second }))
      setIndicators(prev => ({ ...prev, "2ND": !prev["2ND"] }))
      return
    }

    // 如果按了 2ND，处理第二功能
    if (isSecond) {
      handleSecondFunction(action)
      setState(prev => ({ ...prev, second: false }))
      setIndicators(prev => ({ ...prev, "2ND": false }))
      return
    }

    // 数字输入
    if (/^[0-9]$/.test(action)) {
      setState(prev => {
        const newInput = prev.currentInput + action
        return {
          ...prev,
          currentInput: newInput,
          display: newInput,
          error: false,
        }
      })
      return
    }

    // 小数点
    if (action === "decimal") {
      setState(prev => {
        if (prev.currentInput.includes(".")) return prev
        const newInput = prev.currentInput ? prev.currentInput + "." : "0."
        return {
          ...prev,
          currentInput: newInput,
          display: newInput,
        }
      })
      return
    }

    // 正负号
    if (action === "negate") {
      setState(prev => {
        const value = getCurrentValue() * -1
        return {
          ...prev,
          currentInput: value.toString(),
          display: formatDisplay(value),
        }
      })
      return
    }

    // 清除
    if (action === "clear") {
      setState(prev => ({
        ...prev,
        currentInput: "",
        display: "0.00",
        error: false,
      }))
      setPendingOp(null)
      return
    }

    // 全部重置
    if (action === "reset") {
      setState(initialState)
      setPendingOp(null)
      setOperand(0)
      setIndicators(prev => ({
        ...prev,
        "2ND": false,
        "BGN": false,
        "END": true,
      }))
      return
    }

    // 退格
    if (action === "backspace") {
      setState(prev => {
        const newInput = prev.currentInput.slice(0, -1)
        return {
          ...prev,
          currentInput: newInput,
          display: newInput || "0.00",
        }
      })
      return
    }

    // TVM 变量
    if (["n", "iy", "pv", "pmt", "fv"].includes(action)) {
      handleTVMVariable(action)
      return
    }

    // CPT 计算
    if (action === "cpt") {
      setState(prev => ({ ...prev, compute: true }))
      setIndicators(prev => ({ ...prev, "COMPUTE": true }))
      return
    }

    // 运算符
    if (["add", "subtract", "multiply", "divide"].includes(action)) {
      const value = getCurrentValue()
      if (pendingOp) {
        const result = calculate(operand, value, pendingOp)
        setState(prev => ({
          ...prev,
          display: formatDisplay(result),
          currentInput: "",
        }))
        setOperand(result)
      } else {
        setOperand(value)
      }
      setPendingOp(action)
      setState(prev => ({ ...prev, currentInput: "" }))
      return
    }

    // 等号
    if (action === "equals") {
      if (pendingOp) {
        const value = getCurrentValue()
        const result = calculate(operand, value, pendingOp)
        setState(prev => ({
          ...prev,
          display: formatDisplay(result),
          currentInput: "",
        }))
        setPendingOp(null)
      }
      return
    }

    // 数学函数
    handleMathFunction(action)
  }

  const handleSecondFunction = (action: string) => {
    switch (action) {
      case "cf":  // P/Y
        // 设置 P/Y
        const py = getCurrentValue()
        if (py > 0) {
          setState(prev => ({ ...prev, py, cy: py }))
        }
        break
      case "irr":  // BGN
        setState(prev => ({ ...prev, bgn: !prev.bgn }))
        setIndicators(prev => ({
          ...prev,
          "BGN": !prev["BGN"],
          "END": prev["BGN"],
        }))
        break
      case "backspace":  // CLR TVM
        setState(prev => ({
          ...prev,
          n: 0,
          iy: 0,
          pv: 0,
          pmt: 0,
          fv: 0,
          display: "0.00",
          currentInput: "",
        }))
        break
      case "cpt":  // QUIT
        setState(prev => ({ ...prev, mode: "normal" }))
        break
      case "5":  // ICONV
        // 利率转换模式
        break
      case "4":  // DATE
        // 日期计算模式
        break
      case "power":  // BOND
        // 债券计算模式
        break
      case "npv":  // AMORT
        // 摊销模式
        break
      case "3":  // RESET
        setState(initialState)
        setPendingOp(null)
        setOperand(0)
        break
      case "rcl":  // CLR WORK
        setState(prev => ({
          ...prev,
          cashFlows: [0],
          cfIndex: 0,
        }))
        break
      case "ln":  // e^x
        const expValue = Math.exp(getCurrentValue())
        setState(prev => ({
          ...prev,
          display: formatDisplay(expValue),
          currentInput: "",
        }))
        break
      case "sqrt":  // SIN
        const sinValue = Math.sin(getCurrentValue() * (indicators.RAD ? 1 : Math.PI / 180))
        setState(prev => ({
          ...prev,
          display: formatDisplay(sinValue),
          currentInput: "",
        }))
        break
      case "square":  // COS
        const cosValue = Math.cos(getCurrentValue() * (indicators.RAD ? 1 : Math.PI / 180))
        setState(prev => ({
          ...prev,
          display: formatDisplay(cosValue),
          currentInput: "",
        }))
        break
      case "reciprocal":  // TAN
        const tanValue = Math.tan(getCurrentValue() * (indicators.RAD ? 1 : Math.PI / 180))
        setState(prev => ({
          ...prev,
          display: formatDisplay(tanValue),
          currentInput: "",
        }))
        break
      default:
        break
    }
  }

  const handleTVMVariable = (action: string) => {
    const value = getCurrentValue()

    if (state.compute) {
      // 计算模式：计算该变量
      setIndicators(prev => ({ ...prev, "COMPUTE": false }))
      let result: number

      try {
        const periodRate = state.iy / state.py  // 每期利率

        switch (action) {
          case "n":
            result = tvmCalculateN(periodRate, state.pv, state.pmt, state.fv, state.bgn)
            setState(prev => ({ ...prev, n: result, display: formatDisplay(result), currentInput: "", compute: false }))
            break
          case "iy":
            result = tvmCalculateIY(state.n, state.pv, state.pmt, state.fv, state.bgn) * state.py
            setState(prev => ({ ...prev, iy: result, display: formatDisplay(result), currentInput: "", compute: false }))
            break
          case "pv":
            result = tvmCalculatePV(state.n, periodRate, state.pmt, state.fv, state.bgn)
            setState(prev => ({ ...prev, pv: result, display: formatDisplay(result), currentInput: "", compute: false }))
            break
          case "pmt":
            result = tvmCalculatePMT(state.n, periodRate, state.pv, state.fv, state.bgn)
            setState(prev => ({ ...prev, pmt: result, display: formatDisplay(result), currentInput: "", compute: false }))
            break
          case "fv":
            result = tvmCalculateFV(state.n, periodRate, state.pv, state.pmt, state.bgn)
            setState(prev => ({ ...prev, fv: result, display: formatDisplay(result), currentInput: "", compute: false }))
            break
        }
      } catch (e) {
        setState(prev => ({ ...prev, display: "Error", error: true, compute: false }))
      }
    } else {
      // 存储模式：存储该变量
      switch (action) {
        case "n":
          setState(prev => ({ ...prev, n: value, display: formatDisplay(value), currentInput: "" }))
          break
        case "iy":
          setState(prev => ({ ...prev, iy: value, display: formatDisplay(value), currentInput: "" }))
          break
        case "pv":
          setState(prev => ({ ...prev, pv: value, display: formatDisplay(value), currentInput: "" }))
          break
        case "pmt":
          setState(prev => ({ ...prev, pmt: value, display: formatDisplay(value), currentInput: "" }))
          break
        case "fv":
          setState(prev => ({ ...prev, fv: value, display: formatDisplay(value), currentInput: "" }))
          break
      }
    }
  }

  const handleMathFunction = (action: string) => {
    const value = getCurrentValue()
    let result: number

    try {
      switch (action) {
        case "sqrt":
          result = Math.sqrt(value)
          break
        case "square":
          result = value * value
          break
        case "reciprocal":
          if (value === 0) throw new Error("Division by zero")
          result = 1 / value
          break
        case "ln":
          if (value <= 0) throw new Error("Invalid input")
          result = Math.log(value)
          break
        case "percent":
          result = value / 100
          break
        case "power":
          // 需要两个操作数，暂存
          setOperand(value)
          setPendingOp("power")
          setState(prev => ({ ...prev, currentInput: "" }))
          return
        default:
          return
      }

      setState(prev => ({
        ...prev,
        display: formatDisplay(result),
        currentInput: "",
      }))
    } catch (e) {
      setState(prev => ({ ...prev, display: "Error", error: true }))
    }
  }

  const calculate = (a: number, b: number, op: string): number => {
    switch (op) {
      case "add":
        return a + b
      case "subtract":
        return a - b
      case "multiply":
        return a * b
      case "divide":
        if (b === 0) throw new Error("Division by zero")
        return a / b
      case "power":
        return Math.pow(a, b)
      default:
        return b
    }
  }

  // CF 模式的处理
  const handleCFButton = () => {
    setState(prev => {
      if (prev.mode === "cf") {
        return { ...prev, mode: "normal" }
      }
      return {
        ...prev,
        mode: "cf",
        cfIndex: 0,
        display: `CF0=${prev.cashFlows[0]?.toFixed(2) || "0.00"}`,
      }
    })
  }

  // NPV 计算
  const handleNPVButton = () => {
    if (state.mode === "cf") {
      const rate = state.iy
      const npv = calculateNPV(state.cashFlows, rate)
      setState(prev => ({
        ...prev,
        display: formatDisplay(npv),
        currentInput: "",
      }))
    }
  }

  // IRR 计算
  const handleIRRButton = () => {
    if (state.mode === "cf") {
      const irr = calculateIRR(state.cashFlows)
      if (irr !== null) {
        setState(prev => ({
          ...prev,
          display: formatDisplay(irr),
          currentInput: "",
        }))
      } else {
        setState(prev => ({ ...prev, display: "Error", error: true }))
      }
    }
  }

  return (
    <div className="w-full max-w-sm mx-auto">
      {/* 计算器外壳 */}
      <div className="bg-gradient-to-b from-[#F5F0E8] to-[#E8E3DB] rounded-3xl p-4 shadow-2xl border border-gray-300">
        {/* 显示屏区域 */}
        <div className="bg-[#D4CFC2] rounded-lg p-3 mb-4 shadow-inner">
          {/* 状态指示器 */}
          <div className="flex flex-wrap gap-2 text-[10px] text-gray-500 mb-2 font-mono">
            {Object.entries(indicators).map(([key, active]) => (
              <span
                key={key}
                className={cn(
                  "transition-colors",
                  active ? "text-gray-800 font-bold" : "text-gray-400"
                )}
              >
                {key}
              </span>
            ))}
          </div>
          {/* 主显示 */}
          <div className="text-right font-mono text-3xl text-gray-800 tracking-wider">
            {state.display}
          </div>
        </div>

        {/* 按钮区域 */}
        <div className="space-y-2">
          {buttonLayout.map((row, rowIndex) => (
            <div key={rowIndex} className="grid grid-cols-5 gap-1.5">
              {row.map((button, colIndex) => (
                <button
                  key={`${rowIndex}-${colIndex}`}
                  onClick={() => {
                    if (button.action === "cf") handleCFButton()
                    else if (button.action === "npv" && !state.second) handleNPVButton()
                    else if (button.action === "irr" && !state.second) handleIRRButton()
                    else handleButton(button.action)
                  }}
                  className={cn(
                    "relative py-3 px-1 rounded-lg font-semibold text-sm transition-all active:scale-95",
                    colorClasses[button.color],
                    button.wide && "col-span-2"
                  )}
                >
                  {button.secondLabel && (
                    <span className="absolute top-0.5 left-1/2 -translate-x-1/2 text-[8px] text-gray-600 font-normal">
                      {button.secondLabel}
                    </span>
                  )}
                  <span className={button.secondLabel ? "mt-1 block" : ""}>
                    {button.label}
                  </span>
                </button>
              ))}
            </div>
          ))}
        </div>

        {/* TVM 变量显示 */}
        <div className="mt-4 p-3 bg-[#E8E3DB] rounded-lg text-xs font-mono">
          <div className="grid grid-cols-5 gap-2 text-center">
            <div>
              <div className="text-gray-500">N</div>
              <div className="font-semibold">{state.n.toFixed(0)}</div>
            </div>
            <div>
              <div className="text-gray-500">I/Y</div>
              <div className="font-semibold">{state.iy.toFixed(2)}</div>
            </div>
            <div>
              <div className="text-gray-500">PV</div>
              <div className="font-semibold">{state.pv.toFixed(0)}</div>
            </div>
            <div>
              <div className="text-gray-500">PMT</div>
              <div className="font-semibold">{state.pmt.toFixed(2)}</div>
            </div>
            <div>
              <div className="text-gray-500">FV</div>
              <div className="font-semibold">{state.fv.toFixed(0)}</div>
            </div>
          </div>
          <div className="mt-2 flex justify-center gap-4 text-gray-500">
            <span>P/Y: {state.py}</span>
            <span>C/Y: {state.cy}</span>
            <span>{state.bgn ? "BGN" : "END"}</span>
          </div>
        </div>
      </div>

      {/* 使用说明 */}
      <div className="mt-6 text-sm text-gray-600 space-y-2">
        <h3 className="font-semibold text-gray-800">快速指南:</h3>
        <ul className="list-disc list-inside space-y-1 text-xs">
          <li><strong>TVM计算</strong>: 输入4个变量，按 <span className="text-orange-600">CPT</span> 后按第5个变量计算</li>
          <li><strong>2ND</strong>: 按下后可使用按键的第二功能（按键上方小字）</li>
          <li><strong>BGN/END</strong>: 按 2ND → IRR 切换期初/期末付款模式</li>
          <li><strong>CLR TVM</strong>: 按 2ND → → 清除所有TVM变量</li>
          <li><strong>例子</strong>: 计算月供 - 输入N=360, I/Y=6, PV=-100000, FV=0, 按CPT PMT</li>
        </ul>
      </div>
    </div>
  )
}
