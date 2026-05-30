"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

export function LoremIpsumGenerator() {
  const [type, setType] = useState<"paragraphs" | "sentences" | "words">("paragraphs");
  const [count, setCount] = useState("3");
  const [generated, setGenerated] = useState("");
  const [copied, setCopied] = useState(false);

  const LOREM_WORDS = [
    "lorem", "ipsum", "dolor", "sit", "amet", "consectetur", "adipiscing", "elit",
    "sed", "do", "eiusmod", "tempor", "incididunt", "ut", "labore", "et", "dolore",
    "magna", "aliqua", "enim", "ad", "minim", "veniam", "quis", "nostrud",
    "exercitation", "ullamco", "laboris", "nisi", "aliquip", "ex", "ea", "commodo",
    "consequat", "duis", "aute", "irure", "in", "reprehenderit", "voluptate",
    "velit", "esse", "cillum", "fugiat", "nulla", "pariatur", "excepteur", "sint",
    "occaecat", "cupidatat", "non", "proident", "sunt", "culpa", "qui", "officia",
    "deserunt", "mollit", "anim", "id", "est", "laborum", "perspiciatis", "unde",
    "omnis", "iste", "natus", "error", "voluptatem", "accusantium", "doloremque",
    "laudantium", "totam", "rem", "aperiam", "eaque", "ipsa", "quae", "ab", "illo",
    "inventore", "veritatis", "quasi", "architecto", "beatae", "vitae", "dicta",
    "explicabo", "nemo", "ipsam", "voluptas", "aspernatur", "aut", "odit", "fugit",
  ];

  const generateWord = () => LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)];
  const generateSentence = () => {
    const len = 8 + Math.floor(Math.random() * 12);
    const words = Array.from({ length: len }, generateWord);
    words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1);
    return words.join(" ") + ".";
  };
  const generateParagraph = () => {
    const len = 4 + Math.floor(Math.random() * 4);
    return Array.from({ length: len }, generateSentence).join(" ");
  };

  const generate = () => {
    const n = parseInt(count) || 1;
    let result = "";
    if (type === "paragraphs") {
      const paragraphs = Array.from({ length: n }, generateParagraph);
      paragraphs[0] = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. " + paragraphs[0];
      result = paragraphs.join("\n\n");
    } else if (type === "sentences") {
      const sentences = Array.from({ length: n }, generateSentence);
      sentences[0] = "Lorem ipsum dolor sit amet, consectetur adipiscing elit.";
      result = sentences.join(" ");
    } else {
      const words = Array.from({ length: n }, generateWord);
      if (words.length >= 2) { words[0] = "lorem"; words[1] = "ipsum"; }
      result = words.join(" ");
    }
    setGenerated(result);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generated);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-end">
        <div className="space-y-2">
          <Label>Type</Label>
          <Select value={type} onValueChange={(v) => setType(v as typeof type)}>
            <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="paragraphs">Paragraphs</SelectItem>
              <SelectItem value="sentences">Sentences</SelectItem>
              <SelectItem value="words">Words</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Count</Label>
          <Input type="number" min="1" max="100" value={count} onChange={(e) => setCount(e.target.value)} className="w-[100px]" />
        </div>
        <div className="flex gap-2">
          <Button onClick={generate}>Generate</Button>
          {generated && (
            <Button variant="outline" onClick={copyToClipboard}>{copied ? "Copied!" : "Copy"}</Button>
          )}
        </div>
      </div>
      {generated && (
        <Card>
          <CardContent className="p-4">
            <Textarea readOnly value={generated} className="min-h-[200px] resize-y bg-muted/30" />
            <div className="mt-3 text-xs text-muted-foreground">
              {generated.split(/\s+/).length} words • {generated.length} characters
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
