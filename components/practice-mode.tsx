"use client"

import { useState } from "react"
import { GraduationCap, RefreshCw, Loader2, CheckCircle2, XCircle, ArrowRight, Trophy } from "lucide-react"
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import LatexRenderer from '@/components/latex-renderer'

interface Problem {
  question: string
  options: string[]
  answer: string
  explanation: string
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

const DIFFICULTIES = [
  { value: 'de', label: 'Dễ' },
  { value: 'trung-binh', label: 'Trung bình' },
  { value: 'kho', label: 'Khó' },
  { value: 'nang-cao', label: 'Nâng cao' },
]

export default function PracticeMode() {
  const [topic, setTopic] = useState('')
  const [grade, setGrade] = useState('')
  const [difficulty, setDifficulty] = useState('')
  const [problems, setProblems] = useState<Problem[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [showExplanation, setShowExplanation] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [score, setScore] = useState({ correct: 0, total: 0 })
  const [answeredQuestions, setAnsweredQuestions] = useState<Set<number>>(new Set())

  const generateProblems = async () => {
    if (!topic || !grade || !difficulty) return

    setIsLoading(true)
    setProblems([])
    setCurrentIndex(0)
    setSelectedAnswer(null)
    setShowExplanation(false)
    setScore({ correct: 0, total: 0 })
    setAnsweredQuestions(new Set())

    try {
      const response = await fetch('/api/practice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: TOPICS.find((t) => t.value === topic)?.label || topic,
          grade: GRADES.find((g) => g.value === grade)?.label || grade,
          difficulty: DIFFICULTIES.find((d) => d.value === difficulty)?.label || difficulty,
          count: 5,
        }),
      })

      const data = await response.json()
      if (data.problems) {
        setProblems(data.problems)
      }
    } catch (error) {
      console.error('Failed to generate problems:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSelectAnswer = (option: string) => {
    if (showExplanation || answeredQuestions.has(currentIndex)) return
    setSelectedAnswer(option)
  }

  const handleCheckAnswer = () => {
    if (!selectedAnswer || answeredQuestions.has(currentIndex)) return

    setShowExplanation(true)
    setAnsweredQuestions(new Set([...answeredQuestions, currentIndex]))

    const currentProblem = problems[currentIndex]
    const isCorrect =
      selectedAnswer.charAt(0).toUpperCase() === currentProblem.answer.charAt(0).toUpperCase()

    setScore((prev) => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1,
    }))
  }

  const handleNextQuestion = () => {
    if (currentIndex < problems.length - 1) {
      setCurrentIndex(currentIndex + 1)
      setSelectedAnswer(null)
      setShowExplanation(false)
    }
  }

  const currentProblem = problems[currentIndex]
  const isAnswered = answeredQuestions.has(currentIndex)
  const isCorrect =
    isAnswered &&
    selectedAnswer?.charAt(0).toUpperCase() === currentProblem?.answer.charAt(0).toUpperCase()

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-card">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <GraduationCap className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="font-semibold text-foreground">Luyện Tập</h2>
            <p className="text-xs text-muted-foreground">Làm bài tập trắc nghiệm</p>
          </div>
        </div>
        {problems.length > 0 && (
          <Badge variant="secondary" className="text-sm">
            <Trophy className="w-4 h-4 mr-1" />
            {score.correct}/{score.total}
          </Badge>
        )}
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 md:p-6 max-w-4xl mx-auto">
          {/* Settings */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-base">Cài đặt luyện tập</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-muted-foreground">Độ khó</label>
                  <Select value={difficulty} onValueChange={setDifficulty}>
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn độ khó" />
                    </SelectTrigger>
                    <SelectContent>
                      {DIFFICULTIES.map((d) => (
                        <SelectItem key={d.value} value={d.value}>
                          {d.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button
                onClick={generateProblems}
                disabled={!topic || !grade || !difficulty || isLoading}
                className="w-full mt-4"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Đang tạo câu hỏi...
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Tạo câu hỏi luyện tập
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Problem Display */}
          {problems.length > 0 && currentProblem && (
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">
                    Câu {currentIndex + 1}/{problems.length}
                  </CardTitle>
                  <div className="flex gap-1">
                    {problems.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          setCurrentIndex(i)
                          if (!answeredQuestions.has(i)) {
                            setSelectedAnswer(null)
                            setShowExplanation(false)
                          }
                        }}
                        className={cn(
                          'w-8 h-8 rounded-lg text-sm font-medium transition-colors',
                          i === currentIndex
                            ? 'bg-primary text-primary-foreground'
                            : answeredQuestions.has(i)
                            ? 'bg-muted text-muted-foreground'
                            : 'bg-secondary text-secondary-foreground hover:bg-accent'
                        )}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Question */}
                <div className="p-4 bg-muted/50 rounded-xl">
                  <LatexRenderer content={currentProblem.question} />
                </div>

                {/* Options */}
                <div className="flex flex-col gap-3">
                  {currentProblem.options.map((option, i) => {
                    const letter = String.fromCharCode(65 + i)
                    const isSelected = selectedAnswer === option
                    const isCorrectOption =
                      showExplanation &&
                      letter === currentProblem.answer.charAt(0).toUpperCase()
                    const isWrongSelected = showExplanation && isSelected && !isCorrectOption

                    return (
                      <button
                        key={i}
                        onClick={() => handleSelectAnswer(option)}
                        disabled={showExplanation}
                        className={cn(
                          'flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all',
                          isCorrectOption
                            ? 'border-green-500 bg-green-50 dark:bg-green-950/30'
                            : isWrongSelected
                            ? 'border-red-500 bg-red-50 dark:bg-red-950/30'
                            : isSelected
                            ? 'border-primary bg-primary/5'
                            : 'border-border hover:border-primary/50 hover:bg-accent/50'
                        )}
                      >
                        <span
                          className={cn(
                            'flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center font-semibold text-sm',
                            isCorrectOption
                              ? 'bg-green-500 text-white'
                              : isWrongSelected
                              ? 'bg-red-500 text-white'
                              : isSelected
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted text-muted-foreground'
                          )}
                        >
                          {letter}
                        </span>
                        <div className="flex-1 pt-1">
                          <LatexRenderer content={option.replace(/^[A-D]\.\s*/, '')} />
                        </div>
                        {isCorrectOption && <CheckCircle2 className="w-5 h-5 text-green-500 mt-1.5" />}
                        {isWrongSelected && <XCircle className="w-5 h-5 text-red-500 mt-1.5" />}
                      </button>
                    )
                  })}
                </div>

                {/* Explanation */}
                {showExplanation && (
                  <div
                    className={cn(
                      'p-4 rounded-xl border-2',
                      isCorrect
                        ? 'border-green-500 bg-green-50 dark:bg-green-950/30'
                        : 'border-red-500 bg-red-50 dark:bg-red-950/30'
                    )}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="w-5 h-5 text-green-500" />
                          <span className="font-semibold text-green-700 dark:text-green-400">
                            Chính xác!
                          </span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-5 h-5 text-red-500" />
                          <span className="font-semibold text-red-700 dark:text-red-400">
                            Chưa đúng. Đáp án đúng: {currentProblem.answer.charAt(0).toUpperCase()}
                          </span>
                        </>
                      )}
                    </div>
                    <LatexRenderer content={currentProblem.explanation} />
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-3 pt-2">
                  {!showExplanation ? (
                    <Button
                      onClick={handleCheckAnswer}
                      disabled={!selectedAnswer || isAnswered}
                      className="flex-1"
                    >
                      Kiểm tra đáp án
                    </Button>
                  ) : (
                    <Button
                      onClick={handleNextQuestion}
                      disabled={currentIndex >= problems.length - 1}
                      className="flex-1"
                    >
                      Câu tiếp theo
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Completion Message */}
          {problems.length > 0 && score.total === problems.length && (
            <Card className="mt-6">
              <CardContent className="py-8 text-center">
                <Trophy className="w-12 h-12 mx-auto mb-4 text-yellow-500" />
                <h3 className="text-xl font-bold mb-2">Hoàn thành!</h3>
                <p className="text-muted-foreground mb-4">
                  Bạn đã trả lời đúng {score.correct}/{score.total} câu (
                  {Math.round((score.correct / score.total) * 100)}%)
                </p>
                <Button onClick={generateProblems}>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Làm lại
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
