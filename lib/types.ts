export enum Sender {
  USER = 'user',
  BOT = 'bot'
}

export interface Message {
  id: string
  text: string
  sender: Sender
  timestamp: number
  imageUrl?: string
  isThinking?: boolean
}

export interface MathState {
  messages: Message[]
  isLoading: boolean
  error: string | null
}

export enum AppMode {
  SOLVER = 'solver',
  PRACTICE = 'practice',
  TEST_GENERATOR = 'test_generator',
  FORMULAS = 'formulas'
}

export interface PracticeProblem {
  question: string
  options?: string[]
  answer?: string
  explanation?: string
}

export interface TestConfig {
  grade: string
  semester: string
  difficulty: string
  topic: string
  curriculum: string
  questionCount: number
  department?: string
  school?: string
  examCode?: string
  studentName?: string
  studentId?: string
  isMatrixMode?: boolean
  matrixCounts?: { mcq: number; trueFalse: number; shortAnswer: number; essay: number }
  matrixPoints?: { mcq: number; trueFalse: number; shortAnswer: number; essay: number }
  testType?: 'periodic' | 'regular' | 'tnthpt'
}

export interface GeneratedQuestion {
  id: string
  type: 'mcq' | 'trueFalse' | 'shortAnswer' | 'essay'
  question: string
  options?: string[]
  answer: string
  explanation?: string
  points: number
}

export interface GeneratedTest {
  title: string
  questions: GeneratedQuestion[]
  totalPoints: number
  duration: number
  config: TestConfig
}

export interface FormulaCategory {
  id: string
  name: string
  formulas: Formula[]
}

export interface Formula {
  id: string
  name: string
  expression: string
  description: string
  examples?: string[]
}
