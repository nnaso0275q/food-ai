import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

export const config = { api: { bodyParser: false } };

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function readFile(req: Request): Promise<Uint8Array> {
  const arrayBuffer = await req.arrayBuffer();
  return new Uint8Array(arrayBuffer);
}

export async function POST(req: Request) {
  try {
    const imageData = await readFile(req);

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "Describe this image in detail: <image bytes>",
    });

    return NextResponse.json({ extractedText: response.text });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message });
  }
}
