"use client";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import React, { useState } from "react";
import { GeminiAi } from "./_components/GeminiAi";
import { RotateCcw } from "lucide-react";
import Image from "next/image";

export default function Home() {
  // Text to Image
  const [prompt, setPrompt] = useState("");
  const [image, setImage] = useState("");
  const [loading, setLoading] = useState(false);

  // Text to Text
  const [inputText, setInputText] = useState("");
  const [responseText, setResponseText] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  // Image to Texts
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [extractedText, setExtractedText] = useState("");
  const [isExtracting, setIsExtracting] = useState(false);

  // Image to Text function
  const ImageToText = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageFile) return;

    setIsExtracting(true);
    setExtractedText("");

    const formData = new FormData();
    formData.append("image", imageFile);

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64Image = reader.result;
      try {
        const response = await fetch("/api/image-to-text", {
          method: "POST",
          body: formData,
        });
        const data = await response.json();

        if (data.extractedText) {
          setExtractedText(data.extractedText);
        } else {
          alert("Failed image to text");
        }
      } catch (error) {
        console.log("Error:", error);
        alert("failed image to text");
      } finally {
        setIsExtracting(false);
      }
    };
    reader.readAsDataURL(imageFile);
  };

  // Text to image function
  const TextToImage = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setImage("");

    try {
      const response = await fetch("/api/text-to-image", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt }),
      });
      const data = await response.json();

      if (data.image) {
        setImage(data.image);
      } else {
        alert("Failed text to image");
      }
    } catch (error) {
      console.log("Error:", error);
      alert("failed text to image");
    } finally {
      setLoading(false);
    }
  };

  // Text to text function
  const TextToText = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    setResponseText("");
    try {
      const response = await fetch("/api/text-to-text", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ inputText }),
      });
      const textData = await response.json();

      if (textData.text) {
        setResponseText(textData.text);
      } else {
        alert("Failed text to text");
      }
    } catch (error) {
      alert("failed text to text");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-full h-fit">
      <div className="w-full h-14">
        <div className="mx-12 py-4 font-semibold">Ai Tools</div>
      </div>
      <div className="border-b-2" />

      <div className="mx-auto">
        <div className="mx-auto mt-6 h-150 flex justify-center">
          <Tabs defaultValue="account">
            {/* Tabs */}
            <TabsList className="justify-between w-full">
              <TabsTrigger value="image">Image analysis</TabsTrigger>
              <TabsTrigger value="ingredient">
                Ingredient recognition
              </TabsTrigger>
              <TabsTrigger value="created">image created</TabsTrigger>
            </TabsList>

            {/* Image analysis === Image to text*/}
            <form className="w-[600px]" onSubmit={ImageToText}>
              <TabsContent value="image">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Image
                      alt="star"
                      width={24}
                      height={24}
                      src="/star.svg"
                    ></Image>
                    <div className="">Image analysis</div>
                  </div>

                  <RotateCcw
                    className="w-6 h-6"
                    onClick={() => window.location.reload()}
                  />
                </div>
                <p className="text-muted-foreground mt-2 mb-2 font-normal">
                  Upload a food photo, and AI will detect the ingredients.
                </p>
                <div>
                  <div className="py-2 font-medium">Picture</div>
                  <Input
                    id="picture"
                    type="file"
                    accept="image/*"
                    width={300}
                    height={4}
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setImageFile(e.target.files[0]);
                        setImagePreview(URL.createObjectURL(e.target.files[0]));
                      }
                    }}
                  />
                </div>

                {/* Preview */}
                {imagePreview && (
                  <div className="mt-2">
                    <Image
                      width={200}
                      height={200}
                      src={imagePreview}
                      alt="Preview"
                      className="object-cover border rounded-md"
                    ></Image>
                  </div>
                )}

                <Button
                  className="mt-2 grid justify-self-end hover:bg-gray-500"
                  type="submit"
                  disabled={isExtracting || !imageFile}
                >
                  {isExtracting ? "Generatng..." : "Generate"}
                </Button>
                <div className="mt-12 gap-2 flex items-center">
                  <Image
                    alt="star"
                    width={24}
                    height={24}
                    src="/file.svg"
                  ></Image>
                  <p>Here is summary</p>
                </div>
                <div className=" text-muted-foreground mt-2 font-normal text-sm">
                  {isExtracting
                    ? "Working ..."
                    : "First, enter your image to recognize an ingredients."}
                </div>
                <div className="border w-full h-fit rounded-lg mt-2">
                  {extractedText && (
                    <p className="m-4 whitespace-pre-wrap text-sm">
                      {extractedText}
                    </p>
                  )}
                </div>
              </TabsContent>
            </form>

            {/* Ingredient recognition === Text to text*/}
            <form onSubmit={TextToText} className="w-full">
              <TabsContent value="ingredient">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Image
                      alt="star"
                      width={24}
                      height={24}
                      src="/star.svg"
                    ></Image>
                    <div className="">Ingredient recognition</div>
                  </div>

                  <RotateCcw
                    className="w-10 h-8"
                    onClick={() => window.location.reload()}
                  />
                </div>
                <p className="text-muted-foreground mt-2 mb-2">
                  Describe the food, and AI will detect the ingredients.
                </p>
                <Input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Type your message here."
                />
                <Button
                  type="submit"
                  disabled={isGenerating || !inputText}
                  className="mt-2 grid justify-self-end hover:bg-gray-500"
                >
                  {isGenerating ? "Generating..." : "Generate"}
                </Button>
                <div className="mt-12 gap-2 flex items-center">
                  <Image
                    alt="star"
                    width={24}
                    height={24}
                    src="/file.svg"
                  ></Image>
                  <p>Identified Ingredients</p>
                </div>
                <div className="text-muted-foreground mt-2 font-normal text-sm">
                  {isGenerating
                    ? "Working on your image just wait for moment"
                    : "First, enter your text to recognize an ingredients."}
                </div>
                <div className="border w-full h-fit rounded-lg mt-2">
                  {responseText && (
                    <p className="m-4 whitespace-pre-wrap text-sm">
                      {responseText}
                    </p>
                  )}
                </div>
              </TabsContent>
            </form>

            {/* image created === Text to image*/}
            <form onSubmit={TextToImage} className="w-full">
              <TabsContent value="created">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Image
                      alt="star"
                      width={24}
                      height={24}
                      src="/star.svg"
                    ></Image>
                    <div className="">Food image creator</div>
                  </div>
                  <button>
                    <RotateCcw
                      className="w-10 h-8"
                      onClick={() => window.location.reload()}
                    />
                  </button>
                </div>
                <p className="text-muted-foreground mt-2 mb-2">
                  What food image do you want? Describe it briefly.
                </p>
                <Input
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Type your message here."
                />
                <Button
                  type="submit"
                  disabled={loading || !prompt}
                  className="mt-2 grid justify-self-end hover:bg-gray-500"
                >
                  {loading ? "Generating..." : "Generate"}
                </Button>

                <div className="mt-12 gap-2 flex items-center">
                  <Image
                    alt="star"
                    width={24}
                    height={24}
                    src="/photo.svg"
                  ></Image>
                  <p>Result</p>
                </div>
                <div className="border w-full h-fit rounded-lg mt-2">
                  {image && (
                    <div className="w-[300px] h-[300px] ml-4 mb-4 mt-4 ">
                      <Image
                        width={24}
                        height={24}
                        src={image}
                        alt="Generated"
                        className="w-full rounded-lg shadow-lg"
                      />
                    </div>
                  )}
                </div>
              </TabsContent>
            </form>
          </Tabs>
        </div>
      </div>
      <div className="h-20"></div>
      <div className="m-9 flex-1 overflow-auto justify-self-end ">
        <GeminiAi />
      </div>
    </div>
  );
}
