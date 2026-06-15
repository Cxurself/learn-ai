import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { messages, subject, grade } = await req.json();
    const apiKey = process.env.OPENROUTER_API_KEY; 

    if (!apiKey) {
      console.error("API ключ не найден!");
      return NextResponse.json({ reply: "Системная ошибка: Не настроен API-ключ." });
    }

    const response = await fetch("https://api.vsegpt.ru/v1/chat/completions", {
      method: "POST",
      headers: { 
        "Authorization": `Bearer ${apiKey}`, 
        "Content-Type": "application/json" 
      },
      body: JSON.stringify({
        model: "openai/gpt-5.4-nano", 
        messages: [
          { 
            role: "system", 
            content: `Ты — профессиональный ИИ-репетитор для ${grade} класса. Предмет: ${subject}. 
ВНИМАНИЕ: Абсолютно все математические формулы, дроби, переменные и даже простые числа ты ОБЯЗАН оборачивать в знаки доллара ($). 
Для текста используй $формула$, для отдельной строки $$формула$$. 
Пример правильного ответа: Площадь равна $\\frac{1}{2} \\cdot 10 = 5$.
НИКОГДА не пиши LaTeX-код без знаков доллара, иначе система сломается!` 
          },
          ...messages
        ],
      })
    });

    const data = await response.json();

    if (!response.ok || !data.choices) {
      console.error("\n=== ОШИБКА ОТ VSEGPT ===");
      console.error(data);
      console.error("========================\n");
      const errorMessage = data?.error?.message || 'Неизвестная ошибка провайдера';
      return NextResponse.json({ reply: `**Ошибка ИИ:** ${errorMessage}` });
    }

    return NextResponse.json({ reply: data.choices[0].message.content });

  } catch (error) {
    console.error("Критическая ошибка сервера API:", error);
    return NextResponse.json({ reply: "**Сбой сервера!** Проверь терминал." });
  }
}