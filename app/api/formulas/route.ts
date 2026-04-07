import { generateText, Output } from 'ai'
import { z } from 'zod'

export const maxDuration = 60

const formulaSchema = z.object({
  id: z.string(),
  name: z.string(),
  expression: z.string(),
  description: z.string(),
  examples: z.array(z.string()).nullable(),
})

const categorySchema = z.object({
  id: z.string(),
  name: z.string(),
  formulas: z.array(formulaSchema),
})

const formulasResponseSchema = z.object({
  categories: z.array(categorySchema),
})

export async function POST(req: Request) {
  const { topic, grade }: { topic: string; grade: string } = await req.json()

  const prompt = `Bạn là giáo viên Toán THPT chuyên nghiệp. Hãy tổng hợp các công thức quan trọng cho chủ đề sau:

THÔNG TIN:
- Chủ đề: ${topic}
- Khối lớp: ${grade}

YÊU CẦU:
1. Liệt kê TẤT CẢ các công thức quan trọng liên quan
2. Phân loại theo từng nhóm/danh mục
3. Mỗi công thức cần có:
   - Tên công thức
   - Biểu thức (dùng LaTeX, đặt trong $$...$$)
   - Mô tả ngắn gọn
   - 1-2 ví dụ áp dụng (nếu có)
4. Sắp xếp từ cơ bản đến nâng cao
5. Bao gồm cả các công thức biến đổi, mở rộng

Trả về JSON với mảng "categories" chứa các danh mục công thức.`

  const { output } = await generateText({
    model: 'google/gemini-2.5-flash-preview-05-20',
    prompt,
    output: Output.object({ schema: formulasResponseSchema }),
  })

  if (!output) {
    return Response.json({ error: 'Không thể tổng hợp công thức' }, { status: 500 })
  }

  return Response.json(output)
}
