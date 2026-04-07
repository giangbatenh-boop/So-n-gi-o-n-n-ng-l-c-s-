"use client"

import { useState } from "react"
import { Book, Loader2, Search, ChevronDown, ChevronRight, Copy, Check } from "lucide-react"
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import LatexRenderer from '@/components/latex-renderer'

interface Formula {
  id: string
  name: string
  expression: string
  description: string
  examples: string[] | null
}

interface FormulaCategory {
  id: string
  name: string
  formulas: Formula[]
}

const TOPICS = [
  { value: 'phuong-trinh', label: 'Phương trình, Bất phương trình' },
  { value: 'ham-so', label: 'Hàm số và đồ thị' },
  { value: 'dao-ham', label: 'Đạo hàm và ứng dụng' },
  { value: 'tich-phan', label: 'Tích phân' },
  { value: 'luong-giac', label: 'Lượng giác' },
  { value: 'hinh-hoc', label: 'Hình học không gian' },
  { value: 'to-hop', label: 'Tổ hợp, Xác suất' },
  { value: 'day-so', label: 'Dãy số, Cấp số' },
  { value: 'logarit', label: 'Mũ và Logarit' },
  { value: 'vector', label: 'Vector và tọa độ' },
]

const GRADES = [
  { value: '10', label: 'Lớp 10' },
  { value: '11', label: 'Lớp 11' },
  { value: '12', label: 'Lớp 12' },
]

export default function FormulaSystematizer() {
  const [topic, setTopic] = useState('')
  const [grade, setGrade] = useState('')
  const [categories, setCategories] = useState<FormulaCategory[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set())
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const fetchFormulas = async () => {
    if (!topic || !grade) return

    setIsLoading(true)
    setCategories([])

    try {
      const response = await fetch('/api/formulas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: TOPICS.find((t) => t.value === topic)?.label || topic,
          grade: GRADES.find((g) => g.value === grade)?.label || grade,
        }),
      })

      const data = await response.json()
      if (data.categories) {
        setCategories(data.categories)
        // Expand all categories by default
        setExpandedCategories(new Set(data.categories.map((c: FormulaCategory) => c.id)))
      }
    } catch (error) {
      console.error('Failed to fetch formulas:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev)
      if (next.has(categoryId)) {
        next.delete(categoryId)
      } else {
        next.add(categoryId)
      }
      return next
    })
  }

  const copyFormula = async (formula: Formula) => {
    try {
      await navigator.clipboard.writeText(formula.expression)
      setCopiedId(formula.id)
      setTimeout(() => setCopiedId(null), 2000)
    } catch (error) {
      console.error('Failed to copy formula:', error)
    }
  }

  const expandAll = () => {
    setExpandedCategories(new Set(categories.map((c) => c.id)))
  }

  const collapseAll = () => {
    setExpandedCategories(new Set())
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-card">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Book className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="font-semibold text-foreground">Tổng Hợp Công Thức</h2>
            <p className="text-xs text-muted-foreground">Tra cứu công thức theo chủ đề</p>
          </div>
        </div>
        {categories.length > 0 && (
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={expandAll}>
              Mở tất cả
            </Button>
            <Button variant="ghost" size="sm" onClick={collapseAll}>
              Thu gọn
            </Button>
          </div>
        )}
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 md:p-6 max-w-4xl mx-auto">
          {/* Settings */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Search className="w-5 h-5" />
                Tra cứu công thức
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-muted-foreground">Chủ đề</label>
                  <Select value={topic} onValueChange={setTopic}>
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn chủ đề" />
                    </SelectTrigger>
                    <SelectContent>
                      {TOPICS.map((t) => (
                        <SelectItem key={t.value} value={t.value}>
                          {t.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-muted-foreground">Khối lớp</label>
                  <Select value={grade} onValueChange={setGrade}>
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn lớp" />
                    </SelectTrigger>
                    <SelectContent>
                      {GRADES.map((g) => (
                        <SelectItem key={g.value} value={g.value}>
                          {g.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button
                onClick={fetchFormulas}
                disabled={!topic || !grade || isLoading}
                className="w-full mt-4"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Đang tổng hợp...
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4 mr-2" />
                    Tổng hợp công thức
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Formula Categories */}
          {categories.length > 0 && (
            <div className="space-y-4">
              {categories.map((category) => (
                <Collapsible
                  key={category.id}
                  open={expandedCategories.has(category.id)}
                  onOpenChange={() => toggleCategory(category.id)}
                >
                  <Card>
                    <CollapsibleTrigger asChild>
                      <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-base flex items-center gap-2">
                            {expandedCategories.has(category.id) ? (
                              <ChevronDown className="w-5 h-5 text-muted-foreground" />
                            ) : (
                              <ChevronRight className="w-5 h-5 text-muted-foreground" />
                            )}
                            {category.name}
                          </CardTitle>
                          <Badge variant="secondary">{category.formulas.length} công thức</Badge>
                        </div>
                      </CardHeader>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <CardContent className="pt-0">
                        <div className="space-y-4">
                          {category.formulas.map((formula) => (
                            <FormulaCard
                              key={formula.id}
                              formula={formula}
                              onCopy={() => copyFormula(formula)}
                              isCopied={copiedId === formula.id}
                            />
                          ))}
                        </div>
                      </CardContent>
                    </CollapsibleContent>
                  </Card>
                </Collapsible>
              ))}
            </div>
          )}

          {/* Empty State */}
          {!isLoading && categories.length === 0 && topic && grade && (
            <Card>
              <CardContent className="py-12 text-center">
                <Book className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">Chưa có công thức</h3>
                <p className="text-muted-foreground">
                  Nhấn &quot;Tổng hợp công thức&quot; để bắt đầu
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}

function FormulaCard({
  formula,
  onCopy,
  isCopied,
}: {
  formula: Formula
  onCopy: () => void
  isCopied: boolean
}) {
  const [showExamples, setShowExamples] = useState(false)

  return (
    <div className="p-4 bg-muted/30 rounded-xl border border-border">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <h4 className="font-medium text-foreground mb-2">{formula.name}</h4>
          <div className="p-3 bg-card rounded-lg border border-border mb-2">
            <LatexRenderer content={formula.expression} className="text-lg" />
          </div>
          <p className="text-sm text-muted-foreground">{formula.description}</p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={onCopy}
          className={cn(
            'flex-shrink-0',
            isCopied && 'text-green-500'
          )}
        >
          {isCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
        </Button>
      </div>

      {formula.examples && formula.examples.length > 0 && (
        <div className="mt-3">
          <button
            onClick={() => setShowExamples(!showExamples)}
            className="text-sm text-primary hover:underline flex items-center gap-1"
          >
            {showExamples ? (
              <>
                <ChevronDown className="w-4 h-4" />
                Ẩn ví dụ
              </>
            ) : (
              <>
                <ChevronRight className="w-4 h-4" />
                Xem ví dụ ({formula.examples.length})
              </>
            )}
          </button>
          {showExamples && (
            <div className="mt-2 space-y-2">
              {formula.examples.map((example, i) => (
                <div key={i} className="p-3 bg-card rounded-lg border border-border text-sm">
                  <LatexRenderer content={example} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
