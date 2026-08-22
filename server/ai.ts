import { GoogleGenAI, Type } from '@google/genai';

export interface DraftQuestion {
  prompt: string;
  choice_a: string;
  choice_b: string;
  choice_c: string;
  choice_d: string;
  correct_choice: 'a' | 'b' | 'c' | 'd';
  explanation?: string;
}

export async function generateQuizQuestionsFromText(
  sourceText: string,
  questionCount: number = 5,
  customApiKey?: string
): Promise<DraftQuestion[]> {
  const apiKey = customApiKey || process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey.trim() === '' || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('API key is not configured. Please set your API Key in Settings or environment variables.');
  }

  const ai = new GoogleGenAI({
    apiKey: apiKey.trim(),
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const prompt = `Read the following learning content carefully and draft ${questionCount} high-quality, clear multiple-choice questions for self-assessment.

Content to analyze:
"""
${sourceText.slice(0, 15000)}
"""

Requirements:
- Each question must have 4 plausible choices (a, b, c, d).
- Identify the correct choice ('a', 'b', 'c', or 'd').
- Keep prompts concise and directly testing understanding of the provided content.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.7-flash',
    contents: prompt,
    config: {
      systemInstruction: 'You are an educational assessment assistant. Generate clear multiple-choice quiz questions based strictly on the provided text.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            prompt: { type: Type.STRING, description: 'Question text prompt' },
            choice_a: { type: Type.STRING, description: 'Option A' },
            choice_b: { type: Type.STRING, description: 'Option B' },
            choice_c: { type: Type.STRING, description: 'Option C' },
            choice_d: { type: Type.STRING, description: 'Option D' },
            correct_choice: { type: Type.STRING, description: 'Correct choice key: a, b, c, or d' },
            explanation: { type: Type.STRING, description: 'Brief explanation of why the choice is correct' },
          },
          required: ['prompt', 'choice_a', 'choice_b', 'choice_c', 'choice_d', 'correct_choice'],
        },
      },
    },
  });

  const text = response.text?.trim();
  if (!text) {
    throw new Error('No draft questions returned from AI.');
  }

  try {
    const rawQuestions = JSON.parse(text) as DraftQuestion[];
    return rawQuestions.map((q) => ({
      prompt: q.prompt,
      choice_a: q.choice_a,
      choice_b: q.choice_b,
      choice_c: q.choice_c,
      choice_d: q.choice_d,
      correct_choice: (['a', 'b', 'c', 'd'].includes(q.correct_choice?.toLowerCase())
        ? q.correct_choice.toLowerCase()
        : 'a') as 'a' | 'b' | 'c' | 'd',
      explanation: q.explanation || '',
    }));
  } catch (err) {
    console.error('Failed to parse AI response JSON:', text);
    throw new Error('Failed to parse draft questions from AI response.');
  }
}
