"use client";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { useState } from "react";

export const GeminiAi = () => {
  const [input, setInput] = useState<string>("");
  const [messages, setMessages] = useState<{ user: boolean; text: string }[]>(
    []
  );
  const [loading, setLoading] = useState<boolean>(false);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMessage = input;
    setMessages((prev) => [...prev, { user: true, text: userMessage }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: userMessage }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { user: false, text: data.message }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { user: false, text: "Error: Could not get response" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Image width={12} height={12} src="/chat.svg" alt="chat"></Image>
      </DropdownMenuTrigger>

      <DropdownMenuContent className="w-[380px] h-[472px] flex flex-col">
        <div className="flex items-center justify-between px-4 py-2">
          <DropdownMenuLabel>Chat assistant</DropdownMenuLabel>
          <Button
            variant="outline"
            size="sm"
            className="w-8 h-8 p-0"
            onClick={() => setMessages([])}
          >
            ✕
          </Button>
        </div>
        <DropdownMenuSeparator />

        <div className="flex-1 overflow-y-auto px-4 py-2">
          {messages.map((msg, idx) => (
            <p key={idx} className={msg.user ? "text-right" : "text-left"}>
              <span
                className={
                  msg.user
                    ? "bg-blue-200 p-1 rounded"
                    : "bg-gray-200 p-1 rounded"
                }
              >
                {msg.text}
              </span>
            </p>
          ))}
          {loading && <p className="italic text-gray-500">Loading...</p>}
        </div>

        <DropdownMenuSeparator />

        <div className="flex px-4 py-2 gap-2">
          <Input
            placeholder="Type your message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          />
          <Button onClick={sendMessage}>Send</Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
