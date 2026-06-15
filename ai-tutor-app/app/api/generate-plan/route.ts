import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const { grade } = await req.json();
  const apiKey = process.env.OPENROUTER_API_KEY;

  try {
    const response = await fetch("https://api.vsegpt.ru/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "openai/gpt-3.5-turbo",
        messages: [{ role: "user", content: `Составь план на неделю для ${grade} класса. Верни строго JSON: {"plan": [{"day": "Пн", "task": "...", "description": "..."}]}` }],
        response_format: { type: "json_object" }
      })
    });
    const data = await response.json();
    return NextResponse.json(JSON.parse(data.choices[0].message.content));
  } catch (error) {
    return NextResponse.json({ error: "Ошибка" }, { status: 500 });
  }
}