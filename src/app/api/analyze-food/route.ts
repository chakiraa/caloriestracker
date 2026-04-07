import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";
import { FoodAnalysisResult } from "@/lib/types";

const client = new Anthropic();

export async function POST(req: NextRequest) {
  try {
    const { description } = await req.json();

    if (!description || typeof description !== "string") {
      return NextResponse.json(
        { error: "Food description is required" },
        { status: 400 }
      );
    }

    const prompt = `You are a nutrition expert. Analyze the following food description and provide accurate nutritional information.

Food description: "${description.trim()}"

Return a JSON object with these exact fields (numbers only, no units in values):
{
  "name": "concise food name (e.g. '2 Scrambled Eggs' or 'Chicken Caesar Salad')",
  "calories": <number>,
  "protein": <number in grams>,
  "carbs": <number in grams>,
  "fat": <number in grams>,
  "servingSize": "description of the serving (e.g. '2 large eggs' or '1 bowl (350g)')",
  "confidence": "high" | "medium" | "low",
  "notes": "optional brief note if the description was ambiguous or if you made assumptions"
}

Rules:
- Use standard USDA/common nutrition data
- If multiple items are described, sum their totals
- Round all numbers to the nearest whole number
- confidence is "high" for specific well-known foods, "medium" for approximate amounts, "low" for very vague descriptions
- Return ONLY the JSON object, no other text`;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const response = await (client.messages.create as any)({
      model: "claude-opus-4-6",
      max_tokens: 1024,
      thinking: { type: "adaptive" },
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    // Extract text from response
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const textBlock = response.content.find((b: any) => b.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      throw new Error("No text response from Claude");
    }

    const text = textBlock.text.trim();

    // Parse JSON - handle potential markdown code blocks
    let jsonStr = text;
    const codeBlockMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (codeBlockMatch) {
      jsonStr = codeBlockMatch[1].trim();
    }

    const result = JSON.parse(jsonStr) as FoodAnalysisResult;

    // Validate required fields
    if (
      typeof result.calories !== "number" ||
      typeof result.protein !== "number" ||
      typeof result.carbs !== "number" ||
      typeof result.fat !== "number"
    ) {
      throw new Error("Invalid nutritional data from analysis");
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error("Food analysis error:", err);
    const message =
      err instanceof Error ? err.message : "Failed to analyze food";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
