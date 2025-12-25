import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

const ai = new GoogleGenAI({});

export async function POST(req: NextRequest) {
  const { text } = await req.json();
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-lite-preview-09-2025",
    contents: `You are Pinecone Academy's official AI assistant.
Answer naturally about Pinecone Academy only.
User question: "${text}"`,
  });
  return NextResponse.json({ message: response.text });
}
