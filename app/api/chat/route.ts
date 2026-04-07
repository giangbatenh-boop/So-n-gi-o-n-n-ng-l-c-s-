import {
  consumeStream,
  convertToModelMessages,
  streamText,
  UIMessage,
} from 'ai'

export const maxDuration = 60

const MATH_SYSTEM_PROMPT = `Bạn là một giáo viên Toán chuyên nghiệp và thân thiện, chuyên giảng dạy chương trình Toán THPT Việt Nam.

NHIỆM VỤ:
- Giải chi tiết các bài toán từ cơ bản đến nâng cao
- Giải thích rõ ràng từng bước giải
- Sử dụng công thức LaTeX khi cần thiết (đặt trong dấu $$ ... $$)
- Đưa ra các mẹo và phương pháp giải hay

QUY TẮC:
- Luôn trả lời bằng tiếng Việt
- Giải thích cặn kẽ, dễ hiểu cho học sinh
- Khi có hình ảnh bài toán, phân tích và giải chi tiết
- Khuyến khích học sinh tự tư duy

ĐỊNH DẠNG:
- Sử dụng LaTeX cho công thức: $$công thức$$
- Đánh số các bước giải rõ ràng
- Tóm tắt đáp án ở cuối`

export async function POST(req: Request) {
  const { messages, imageData }: { messages: UIMessage[]; imageData?: string } = await req.json()

  const modelMessages = await convertToModelMessages(messages)

  // If there's image data, add it to the last user message
  if (imageData && modelMessages.length > 0) {
    const lastMessage = modelMessages[modelMessages.length - 1]
    if (lastMessage.role === 'user') {
      const textContent = typeof lastMessage.content === 'string' 
        ? lastMessage.content 
        : lastMessage.content.filter(c => c.type === 'text').map(c => (c as { type: 'text'; text: string }).text).join(' ')
      
      lastMessage.content = [
        {
          type: 'image' as const,
          image: imageData,
        },
        {
          type: 'text' as const,
          text: textContent || 'Hãy giải bài toán trong hình này.',
        },
      ]
    }
  }

  const result = streamText({
    model: 'google/gemini-2.5-flash-preview-05-20',
    system: MATH_SYSTEM_PROMPT,
    messages: modelMessages,
    abortSignal: req.signal,
  })

  return result.toUIMessageStreamResponse({
    originalMessages: messages,
    consumeSseStream: consumeStream,
  })
}
