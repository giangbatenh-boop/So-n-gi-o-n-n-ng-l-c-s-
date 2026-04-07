import { generateText, Output } from 'ai'
import { z } from 'zod'

export const maxDuration = 60

const problemSchema = z.object({
  question: z.string(),
  options: z.array(z.string()),
  answer: z.string(),
  explanation: z.string(),
})

const problemsSchema = z.object({
  problems: z.array(problemSchema),
})

export async function POST(req: Request) {
  const { topic, grade, difficulty, count = 5 }: { 
    topic: string
    grade: string
    difficulty: string
    count?: number 
  } = await req.json()

  const prompt = `Bạn là giáo viên Toán THPT chuyên nghiệp. Hãy tạo ${count} câu hỏi trắc nghiệm để luyện tập với các thông tin sau:

THÔNG TIN:
- Chủ đề: ${topic}
- Khối lớp: ${grade}
- Độ khó: ${difficulty}

YÊU CẦU:
1. Mỗi câu hỏi có 4 lựa chọn A, B, C, D
2. Chỉ có 1 đáp án đúng
3. Có giải thích chi tiết cho đáp án
4. Sử dụng LaTeX cho công thức (đặt trong $$...$$)
5. Độ khó phải đa dạng trong phạm vi yêu cầu
6. Câu hỏi phải thực tế và hữu ích cho thi THPT

Trả về JSON với mảng "problems" chứa các câu hỏi.`

  const { output } = await generateText({
    model: 'google/gemini-2.5-flash-preview-05-20',
    prompt,
    output: Output.object({ schema: problemsSchema }),
  })

  if (!output) {
    return Response.json({ error: 'Không thể tạo câu hỏi' }, { status: 500 })
  }

  return Response.json(output)
}
