"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Download, Trash2, FileText, X, Check } from "lucide-react";

interface Note {
  id: string;
  title: string;
  content: string;
  updatedAt: number;
}

const STORAGE_KEY = "toolverse-notepad-notes";

function loadNotes(): Note[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveNotes(notes: Note[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  } catch {
    // localStorage unavailable
  }
}

export function Notepad() {
  const [notes, setNotes] = useState<Note[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  });
  const [activeNoteId, setActiveNoteId] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      const parsed = data ? JSON.parse(data) : [];
      return parsed.length > 0 ? parsed[0].id : null;
    } catch {
      return null;
    }
  });
  const [saved, setSaved] = useState(false);
  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initialRef = useRef(true);

  const activeNote = notes.find((n) => n.id === activeNoteId) || null;

  const persistNotes = useCallback((updatedNotes: Note[]) => {
    setNotes(updatedNotes);
    saveNotes(updatedNotes);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }, []);

  useEffect(() => {
    if (initialRef.current) return;

    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }
    autoSaveTimerRef.current = setTimeout(() => {
      saveNotes(notes);
    }, 500);

    return () => {
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    };
  }, [notes]);

  const createNote = () => {
    const newNote: Note = {
      id: Date.now().toString() + Math.random().toString(36).slice(2),
      title: `Note ${notes.length + 1}`,
      content: "",
      updatedAt: Date.now(),
    };
    const updated = [newNote, ...notes];
    persistNotes(updated);
    setActiveNoteId(newNote.id);
  };

  const deleteNote = (id: string) => {
    const updated = notes.filter((n) => n.id !== id);
    persistNotes(updated);
    if (activeNoteId === id) {
      setActiveNoteId(updated.length > 0 ? updated[0].id : null);
    }
  };

  const updateNoteContent = (content: string) => {
    if (!activeNoteId) return;
    const updated = notes.map((n) =>
      n.id === activeNoteId ? { ...n, content, updatedAt: Date.now() } : n
    );
    setNotes(updated);
  };

  const updateNoteTitle = (title: string) => {
    if (!activeNoteId) return;
    const updated = notes.map((n) =>
      n.id === activeNoteId ? { ...n, title, updatedAt: Date.now() } : n
    );
    setNotes(updated);
  };

  const downloadNote = () => {
    if (!activeNote) return;
    const blob = new Blob([activeNote.content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeNote.title.replace(/[^a-zA-Z0-9]/g, "_")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const clearNote = () => {
    if (!activeNoteId) return;
    updateNoteContent("");
  };

  const wordCount = activeNote?.content.trim().split(/\s+/).filter(Boolean).length || 0;
  const charCount = activeNote?.content.length || 0;
  const charNoSpacesCount = activeNote?.content.replace(/\s/g, "").length || 0;
  const lineCount = activeNote?.content.split("\n").length || 0;

  return (
    <div className="space-y-4">
      {/* Tab Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {notes.map((note) => (
          <button
            key={note.id}
            onClick={() => setActiveNoteId(note.id)}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-sm whitespace-nowrap transition-colors shrink-0 ${
              activeNoteId === note.id
                ? "bg-primary text-primary-foreground"
                : "bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            <FileText className="w-3 h-3" />
            {note.title}
            {notes.length > 1 && (
              <span
                className="ml-1 hover:text-red-400"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteNote(note.id);
                }}
              >
                <X className="w-3 h-3" />
              </span>
            )}
          </button>
        ))}
        <Button variant="ghost" size="sm" onClick={createNote} className="shrink-0 gap-1">
          <Plus className="w-4 h-4" />
          New Note
        </Button>
      </div>

      {activeNote ? (
        <>
          {/* Note Title */}
          <Input
            value={activeNote.title}
            onChange={(e) => updateNoteTitle(e.target.value)}
            placeholder="Note title..."
            className="font-semibold text-lg"
          />

          {/* Toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={downloadNote} className="gap-1">
              <Download className="w-4 h-4" />
              Download .txt
            </Button>
            <Button variant="outline" size="sm" onClick={clearNote} className="gap-1">
              <Trash2 className="w-4 h-4" />
              Clear
            </Button>
            {saved && (
              <span className="flex items-center gap-1 text-xs text-green-500">
                <Check className="w-3 h-3" /> Auto-saved
              </span>
            )}
          </div>

          {/* Textarea */}
          <Textarea
            value={activeNote.content}
            onChange={(e) => updateNoteContent(e.target.value)}
            placeholder="Start writing..."
            className="min-h-[300px] font-mono text-sm resize-y"
          />

          {/* Stats */}
          <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
            <Badge variant="secondary">{wordCount} words</Badge>
            <Badge variant="secondary">{charCount} characters</Badge>
            <Badge variant="secondary">{charNoSpacesCount} chars (no spaces)</Badge>
            <Badge variant="secondary">{lineCount} lines</Badge>
          </div>
        </>
      ) : (
        <div className="text-center py-12">
          <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground mb-3">No notes yet. Create one to get started!</p>
          <Button onClick={createNote} className="gap-2">
            <Plus className="w-4 h-4" />
            Create Note
          </Button>
        </div>
      )}
    </div>
  );
}
