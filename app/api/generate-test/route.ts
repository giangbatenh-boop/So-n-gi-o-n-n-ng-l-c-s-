import { generateText, Output } from 'ai'
import { z } from 'zod'
import type { TestConfig, GeneratedQuestion } from '@/lib/types'

export const maxDuration = 120

const questionSchema = z.object({
  id: z.string(),
  type: z.enum(['mcq', 'trueFalse', 'shortAnswer', 'essay']),
  question: z.string(),
  options: z.array(z.string()).nullable(),
  answer: z.string(),
  explanation: z.string().nullable(),
  points: z.number(),
})

const testSchema = z.object({
  title: z.string(),
  questions: z.array(questionSchema),
  totalPoints: z.number(),
  duration: z.number(),
})

function getTestTypeLabel(testType?: string): string {
  switch (testType) {
    case 'periodic':
      return 'Kiểm tra định kỳ'
    case 'regular':
      return 'Kiểm tra thường xuyên'
    case 'tnthpt':
      return 'Thi Tốt nghiệp THPT'
    default:
      return 'Kiểm tra'
  }
}

function buildPrompt(config: TestConfig): string {
  const testTypeLabel = getTestTypeLabel(config.testType)
  
  let questionStructure = ''
  if (config.isMatrixMode && config.matrixCounts) {
    const parts = []
    if (config.matrixCounts.mcq > 0) {
      parts.push(`${config.matrixCounts.mcq} câu trắc nghiệm (mỗi câu ${config.matrixPoints?.mcq || 0.25} điểm)`)
    }
    if (config.matrixCounts.trueFalse > 0) {
      parts.push(`${config.matrixCounts.trueFalse} câu đúng/sai (mỗi câu ${config.matrixPoints?.trueFalse || 0.25} điểm)`)
    }
    if (config.matrixCounts.shortAnswer > 0) {
      parts.push(`${config.matrixCounts.shortAnswer} câu trả lời ngắn (mỗi câu ${config.matrixPoints?.shortAnswer || 0.5} điểm)`)
    }
    if (config.matrixCounts.essay > 0) {
      parts.push(`${config.matrixCounts.essay} câu tự luận (mỗi câu ${config.matrixPoints?.essay || 2} điểm)`)
    }
    questionStructure = parts.join(', ')
  } else {
    questionStructure = `${config.questionCount} câu hỏi`
  }

  return `Bạn là giáo viên Toán THPT chuyên nghiệp. Hãy tạo một đề ${testTypeLabel} với các thông tin sau:

THÔNG TIN ĐỀ THI:
- Khối lớp: ${config.grade}
- Học kỳ: ${config.semester}
- Độ khó: ${config.difficulty}
- Chủ đề: ${config.topic}
- Chương trình: ${config.curriculum}
- Cấu trúc: ${questionStructure}
${config.school ? `- Trường: ${config.school}` : ''}
${config.department ? `- Tổ bộ môn: ${config.department}` : ''}

YÊU CẦU:
1. Tạo đề thi hoàn chỉnh theo đúng cấu trúc yêu cầu
2. Mỗi câu hỏi phải có đáp án chi tiết
3. Độ khó phù hợp với yêu cầu (${config.difficulty})
4. Sử dụng công thức LaTeX khi cần (đặt trong $$...$$)
5. Câu hỏi phải rõ ràng, không mơ hồ
6. Với câu trắc nghiệm, tạo 4 lựa chọn A, B, C, D
7. Với câu đúng/sai, tạo 4 mệnh đề và xác định đúng/sai cho từng mệnh đề

QUAN TRỌNG: Trả về JSON theo đúng schema đã định nghĩa.`
}

export async function POST(req: Request) {
  const { config }: { config: TestConfig } = await req.json()

  const prompt = buildPrompt(config)

  const { output } = await generateText({
    model: 'google/gemini-2.5-flash-preview-05-20',
    prompt,
    output: Output.object({ schema: testSchema }),
  })

  if (!output) {
    return Response.json({ error: 'Không thể tạo đề thi' }, { status: 500 })
  }

  return Response.json({
    ...output,
    config,
  })
}
