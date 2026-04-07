"use client"

import { useState } from "react"
import { FileText, Loader2, Download, Eye, RefreshCw, Settings2, Printer } from "lucide-react"
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import type { TestConfig, GeneratedTest, GeneratedQuestion } from '@/lib/types'
import LatexRenderer from '@/components/latex-renderer'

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
  { value: 'tong-hop', label: 'Tổng hợp (Ôn thi THPT)' },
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

const TEST_TYPES = [
  { value: 'regular', label: 'Kiểm tra thường xuyên' },
  { value: 'periodic', label: 'Kiểm tra định kỳ' },
  { value: 'tnthpt', label: 'Thi Tốt nghiệp THPT' },
]

const SEMESTERS = [
  { value: 'hk1', label: 'Học kỳ 1' },
  { value: 'hk2', label: 'Học kỳ 2' },
]

const CURRICULUMS = [
  { value: 'canh-dieu', label: 'Cánh Diều' },
  { value: 'chan-troi', label: 'Chân Trời Sáng Tạo' },
  { value: 'ket-noi', label: 'Kết Nối Tri Thức' },
]

export default function TestGenerator() {
  const [config, setConfig] = useState<Partial<TestConfig>>({
    grade: '',
    semester: '',
    difficulty: '',
    topic: '',
    curriculum: '',
    questionCount: 40,
    testType: 'tnthpt',
    isMatrixMode: true,
    matrixCounts: { mcq: 35, trueFalse: 4, shortAnswer: 0, essay: 1 },
    matrixPoints: { mcq: 0.2, trueFalse: 0.25, shortAnswer: 0.5, essay: 2 },
  })
  const [generatedTest, setGeneratedTest] = useState<GeneratedTest | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [showAnswers, setShowAnswers] = useState(false)

  const updateConfig = (key: keyof TestConfig, value: unknown) => {
    setConfig((prev) => ({ ...prev, [key]: value }))
  }

  const generateTest = async () => {
    if (!config.grade || !config.topic || !config.difficulty) return

    setIsLoading(true)
    setGeneratedTest(null)

    try {
      const response = await fetch('/api/generate-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          config: {
            ...config,
            grade: GRADES.find((g) => g.value === config.grade)?.label || config.grade,
            topic: TOPICS.find((t) => t.value === config.topic)?.label || config.topic,
            difficulty: DIFFICULTIES.find((d) => d.value === config.difficulty)?.label || config.difficulty,
            semester: SEMESTERS.find((s) => s.value === config.semester)?.label || config.semester,
            curriculum: CURRICULUMS.find((c) => c.value === config.curriculum)?.label || config.curriculum,
            testType: config.testType,
          },
        }),
      })

      const data = await response.json()
      if (data.questions) {
        setGeneratedTest(data)
      }
    } catch (error) {
      console.error('Failed to generate test:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const printTest = () => {
    window.print()
  }

  const getQuestionTypeLabel = (type: string) => {
    switch (type) {
      case 'mcq':
        return 'Trắc nghiệm'
      case 'trueFalse':
        return 'Đúng/Sai'
      case 'shortAnswer':
        return 'Trả lời ngắn'
      case 'essay':
        return 'Tự luận'
      default:
        return type
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-card print:hidden">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <FileText className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="font-semibold text-foreground">Tạo Đề Kiểm Tra</h2>
            <p className="text-xs text-muted-foreground">Tạo đề thi tự động bằng AI</p>
          </div>
        </div>
        {generatedTest && (
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowAnswers(!showAnswers)}>
              <Eye className="w-4 h-4 mr-2" />
              {showAnswers ? 'Ẩn đáp án' : 'Hiện đáp án'}
            </Button>
            <Button variant="outline" size="sm" onClick={printTest}>
              <Printer className="w-4 h-4 mr-2" />
              In đề
            </Button>
          </div>
        )}
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 md:p-6 max-w-5xl mx-auto print:p-0 print:max-w-none">
          {/* Configuration */}
          <Card className="mb-6 print:hidden">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Settings2 className="w-5 h-5" />
                Cấu hình đề thi
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="basic" className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-4">
                  <TabsTrigger value="basic">Cơ bản</TabsTrigger>
                  <TabsTrigger value="advanced">Nâng cao</TabsTrigger>
                </TabsList>

                <TabsContent value="basic" className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="flex flex-col gap-2">
                      <Label>Loại bài kiểm tra</Label>
                      <Select value={config.testType} onValueChange={(v) => updateConfig('testType', v as TestConfig['testType'])}>
                        <SelectTrigger>
                          <SelectValue placeholder="Chọn loại" />
                        </SelectTrigger>
                        <SelectContent>
                          {TEST_TYPES.map((t) => (
                            <SelectItem key={t.value} value={t.value}>
                              {t.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex flex-col gap-2">
                      <Label>Khối lớp</Label>
                      <Select value={config.grade} onValueChange={(v) => updateConfig('grade', v)}>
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
                      <Label>Học kỳ</Label>
                      <Select value={config.semester} onValueChange={(v) => updateConfig('semester', v)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Chọn học kỳ" />
                        </SelectTrigger>
                        <SelectContent>
                          {SEMESTERS.map((s) => (
                            <SelectItem key={s.value} value={s.value}>
                              {s.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex flex-col gap-2">
                      <Label>Chủ đề</Label>
                      <Select value={config.topic} onValueChange={(v) => updateConfig('topic', v)}>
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
                      <Label>Độ khó</Label>
                      <Select value={config.difficulty} onValueChange={(v) => updateConfig('difficulty', v)}>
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

                    <div className="flex flex-col gap-2">
                      <Label>Chương trình</Label>
                      <Select value={config.curriculum} onValueChange={(v) => updateConfig('curriculum', v)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Chọn chương trình" />
                        </SelectTrigger>
                        <SelectContent>
                          {CURRICULUMS.map((c) => (
                            <SelectItem key={c.value} value={c.value}>
                              {c.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="advanced" className="space-y-4">
                  <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
                    <Switch
                      id="matrix-mode"
                      checked={config.isMatrixMode}
                      onCheckedChange={(v) => updateConfig('isMatrixMode', v)}
                    />
                    <Label htmlFor="matrix-mode" className="cursor-pointer">
                      Sử dụng ma trận đề thi (phân bổ theo dạng câu hỏi)
                    </Label>
                  </div>

                  {config.isMatrixMode ? (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="flex flex-col gap-2">
                        <Label>Trắc nghiệm</Label>
                        <Input
                          type="number"
                          value={config.matrixCounts?.mcq || 0}
                          onChange={(e) =>
                            updateConfig('matrixCounts', {
                              ...config.matrixCounts,
                              mcq: parseInt(e.target.value) || 0,
                            })
                          }
                          min={0}
                        />
                        <span className="text-xs text-muted-foreground">
                          {config.matrixPoints?.mcq} điểm/câu
                        </span>
                      </div>

                      <div className="flex flex-col gap-2">
                        <Label>Đúng/Sai</Label>
                        <Input
                          type="number"
                          value={config.matrixCounts?.trueFalse || 0}
                          onChange={(e) =>
                            updateConfig('matrixCounts', {
                              ...config.matrixCounts,
                              trueFalse: parseInt(e.target.value) || 0,
                            })
                          }
                          min={0}
                        />
                        <span className="text-xs text-muted-foreground">
                          {config.matrixPoints?.trueFalse} điểm/mệnh đề
                        </span>
                      </div>

                      <div className="flex flex-col gap-2">
                        <Label>Trả lời ngắn</Label>
                        <Input
                          type="number"
                          value={config.matrixCounts?.shortAnswer || 0}
                          onChange={(e) =>
                            updateConfig('matrixCounts', {
                              ...config.matrixCounts,
                              shortAnswer: parseInt(e.target.value) || 0,
                            })
                          }
                          min={0}
                        />
                        <span className="text-xs text-muted-foreground">
                          {config.matrixPoints?.shortAnswer} điểm/câu
                        </span>
                      </div>

                      <div className="flex flex-col gap-2">
                        <Label>Tự luận</Label>
                        <Input
                          type="number"
                          value={config.matrixCounts?.essay || 0}
                          onChange={(e) =>
                            updateConfig('matrixCounts', {
                              ...config.matrixCounts,
                              essay: parseInt(e.target.value) || 0,
                            })
                          }
                          min={0}
                        />
                        <span className="text-xs text-muted-foreground">
                          {config.matrixPoints?.essay} điểm/câu
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2 max-w-xs">
                      <Label>Số câu hỏi</Label>
                      <Input
                        type="number"
                        value={config.questionCount}
                        onChange={(e) => updateConfig('questionCount', parseInt(e.target.value) || 10)}
                        min={5}
                        max={100}
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                    <div className="flex flex-col gap-2">
                      <Label>Tên trường (tùy chọn)</Label>
                      <Input
                        value={config.school || ''}
                        onChange={(e) => updateConfig('school', e.target.value)}
                        placeholder="VD: THPT Chu Văn An"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label>Tổ bộ môn (tùy chọn)</Label>
                      <Input
                        value={config.department || ''}
                        onChange={(e) => updateConfig('department', e.target.value)}
                        placeholder="VD: Tổ Toán - Tin"
                      />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              <Button
                onClick={generateTest}
                disabled={!config.grade || !config.topic || !config.difficulty || isLoading}
                className="w-full mt-6"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Đang tạo đề thi...
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Tạo đề thi
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Generated Test Display */}
          {generatedTest && (
            <Card className="print:border-none print:shadow-none">
              <CardContent className="p-6 print:p-0">
                {/* Test Header */}
                <div className="text-center mb-8 print:mb-4">
                  {config.school && (
                    <p className="text-sm font-medium text-muted-foreground mb-1">{config.school}</p>
                  )}
                  {config.department && (
                    <p className="text-xs text-muted-foreground mb-2">{config.department}</p>
                  )}
                  <h1 className="text-xl font-bold mb-2">{generatedTest.title}</h1>
                  <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
                    <span>Thời gian: {generatedTest.duration} phút</span>
                    <span>Tổng điểm: {generatedTest.totalPoints} điểm</span>
                  </div>
                </div>

                {/* Questions by Type */}
                {['mcq', 'trueFalse', 'shortAnswer', 'essay'].map((type) => {
                  const questions = generatedTest.questions.filter((q) => q.type === type)
                  if (questions.length === 0) return null

                  return (
                    <div key={type} className="mb-8">
                      <h3 className="text-lg font-semibold mb-4 pb-2 border-b border-border">
                        {getQuestionTypeLabel(type)}
                        <Badge variant="secondary" className="ml-2">
                          {questions.length} câu
                        </Badge>
                      </h3>
                      <div className="space-y-6">
                        {questions.map((question, index) => (
                          <QuestionDisplay
                            key={question.id}
                            question={question}
                            index={index + 1}
                            showAnswer={showAnswers}
                          />
                        ))}
                      </div>
                    </div>
                  )
                })}

                {/* Answer Key */}
                {showAnswers && (
                  <div className="mt-8 pt-6 border-t-2 border-dashed border-border print:break-before-page">
                    <h3 className="text-lg font-bold mb-4">BẢNG ĐÁP ÁN</h3>
                    <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                      {generatedTest.questions
                        .filter((q) => q.type === 'mcq')
                        .map((q, i) => (
                          <div
                            key={q.id}
                            className="flex items-center justify-between p-2 bg-muted rounded text-sm"
                          >
                            <span className="font-medium">{i + 1}.</span>
                            <span className="font-bold text-primary">{q.answer.charAt(0).toUpperCase()}</span>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}

function QuestionDisplay({
  question,
  index,
  showAnswer,
}: {
  question: GeneratedQuestion
  index: number
  showAnswer: boolean
}) {
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <span className="font-semibold flex-shrink-0">Câu {index}.</span>
        <div className="flex-1">
          <LatexRenderer content={question.question} />
        </div>
        <span className="text-xs text-muted-foreground flex-shrink-0">({question.points} điểm)</span>
      </div>

      {question.options && question.options.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-8">
          {question.options.map((option, i) => (
            <div key={i} className="flex gap-2">
              <span className="font-medium">{String.fromCharCode(65 + i)}.</span>
              <LatexRenderer content={option} />
            </div>
          ))}
        </div>
      )}

      {showAnswer && (
        <div className="pl-8 mt-2 p-3 bg-green-50 dark:bg-green-950/30 rounded-lg border border-green-200 dark:border-green-800">
          <p className="text-sm font-medium text-green-700 dark:text-green-400">
            Đáp án: {question.answer}
          </p>
          {question.explanation && (
            <div className="text-sm text-green-600 dark:text-green-300 mt-1">
              <LatexRenderer content={question.explanation} />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
