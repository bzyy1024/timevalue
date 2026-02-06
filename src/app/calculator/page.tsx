"use client"

import * as React from "react"
import { ProfessionalCalculator } from "@/components/calculator/professional-calculator"
import { CalculatorGuide } from "@/components/calculator/calculator-guide"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"

export default function CalculatorPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-900 dark:to-slate-800 py-8">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="mb-6 flex items-center justify-between">
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              返回主页
            </Button>
          </Link>
          <h1 className="text-2xl font-bold text-center">BA II Plus 专业计算器</h1>
          <ThemeToggle />
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 左侧：计算器 */}
          <div className="flex justify-center lg:justify-end">
            <ProfessionalCalculator />
          </div>
          
          {/* 右侧：说明和案例 */}
          <div className="lg:max-w-lg">
            <CalculatorGuide />
          </div>
        </div>
      </div>
    </main>
  )
}
