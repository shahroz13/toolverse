"use client";

import { useState, useCallback } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Copy, Check, Bold, Italic, Heading1, Link2, List, ListOrdered, Code2, Quote, Minus } from "lucide-react";
import ReactMarkdown from "react-markdown";

const defaultMarkdown = `# Welcome to Markdown Preview

This is a **live markdown preview** tool. Write on the left, see the result on the right!

## Features

- **Bold** and *italic* text
- Ordered and unordered lists
- [Links](https://example.com)
- Inline \`code\` and code blocks

### Code Example

\`\`\`javascript
function hello(name) {
  console.log(\`Hello, \${name}!\`);
}
\`\`\`

### Blockquote

> The best way to predict the future is to invent it.
> — Alan Kay

### Table

| Tool | Category | Rating |
|------|----------|--------|
| Markdown Preview | Developer | ⭐⭐⭐⭐⭐ |
| Regex Tester | Developer | ⭐⭐⭐⭐ |

---

*Made with ❤️ by ToolVerse*
`;

export function MarkdownPreview() {
  const [markdown, setMarkdown] = useState(defaultMarkdown);
  const [copiedHtml, setCopiedHtml] = useState(false);
  const [copiedMd, setCopiedMd] = useState(false);

  const insertMarkdown = useCallback((before: string, after: string = "") => {
    const textarea = document.querySelector<HTMLTextAreaElement>("[data-markdown-editor]");
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = markdown.substring(start, end) || "text";

    const newMarkdown =
      markdown.substring(0, start) +
      before + selectedText + after +
      markdown.substring(end);

    setMarkdown(newMarkdown);

    // Restore cursor position
    requestAnimationFrame(() => {
      textarea.focus();
      const newCursorPos = start + before.length + selectedText.length + after.length;
      textarea.setSelectionRange(start + before.length, newCursorPos - after.length);
    });
  }, [markdown]);

  const getHtmlOutput = useCallback(() => {
    // Create a temporary div to get the rendered HTML
    const tempDiv = document.createElement("div");
    // Use the rendered content from ReactMarkdown
    const previewEl = document.querySelector("[data-markdown-preview]");
    if (previewEl) {
      return previewEl.innerHTML;
    }
    return "";
  }, []);

  const copyHtml = () => {
    const html = getHtmlOutput();
    navigator.clipboard.writeText(html);
    setCopiedHtml(true);
    setTimeout(() => setCopiedHtml(false), 2000);
  };

  const copyMarkdown = () => {
    navigator.clipboard.writeText(markdown);
    setCopiedMd(true);
    setTimeout(() => setCopiedMd(false), 2000);
  };

  const toolbarActions = [
    { icon: Bold, label: "Bold", action: () => insertMarkdown("**", "**") },
    { icon: Italic, label: "Italic", action: () => insertMarkdown("*", "*") },
    { icon: Heading1, label: "Heading", action: () => insertMarkdown("## ") },
    { icon: Link2, label: "Link", action: () => insertMarkdown("[", "](url)") },
    { icon: List, label: "Unordered List", action: () => insertMarkdown("- ") },
    { icon: ListOrdered, label: "Ordered List", action: () => insertMarkdown("1. ") },
    { icon: Code2, label: "Code", action: () => insertMarkdown("`", "`") },
    { icon: Quote, label: "Blockquote", action: () => insertMarkdown("> ") },
    { icon: Minus, label: "Horizontal Rule", action: () => insertMarkdown("\n---\n") },
  ];

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center gap-1 flex-wrap">
        {toolbarActions.map((tool, i) => (
          <Button
            key={tool.label}
            variant="outline"
            size="sm"
            onClick={tool.action}
            title={tool.label}
            className="h-8 w-8 p-0"
          >
            <tool.icon className="w-4 h-4" />
          </Button>
        ))}
        <Separator orientation="vertical" className="h-6 mx-1" />
        <Button variant="outline" size="sm" onClick={copyMarkdown} title="Copy Markdown">
          {copiedMd ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
          <span className="ml-1 text-xs">MD</span>
        </Button>
        <Button variant="outline" size="sm" onClick={copyHtml} title="Copy HTML">
          {copiedHtml ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
          <span className="ml-1 text-xs">HTML</span>
        </Button>
      </div>

      {/* Split Editor / Preview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Editor */}
        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            Markdown Editor
            <Badge variant="secondary" className="text-xs">{markdown.length} chars</Badge>
          </Label>
          <Textarea
            data-markdown-editor
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            placeholder="Write your markdown here..."
            className="min-h-[400px] font-mono text-sm resize-y"
          />
        </div>

        {/* Preview */}
        <div className="space-y-2">
          <Label>Preview</Label>
          <Card>
            <CardContent className="p-4">
              <div
                data-markdown-preview
                className="prose prose-sm dark:prose-invert max-w-none min-h-[400px] overflow-y-auto max-h-[500px]
                  prose-headings:mt-4 prose-headings:mb-2
                  prose-p:my-2
                  prose-pre:bg-muted prose-pre:rounded-lg
                  prose-code:text-primary prose-code:before:content-[''] prose-code:after:content-['']
                  prose-blockquote:border-l-primary
                  prose-a:text-primary prose-a:no-underline hover:prose-a:underline
                  prose-table:text-sm
                  prose-th:border prose-th:p-2 prose-th:bg-muted
                  prose-td:border prose-td:p-2"
              >
                <ReactMarkdown>{markdown}</ReactMarkdown>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
