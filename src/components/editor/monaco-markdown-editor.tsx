"use client";

import React from "react";
import Editor from "@monaco-editor/react";

interface MonacoMarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
}

export function MonacoMarkdownEditor({ value, onChange }: MonacoMarkdownEditorProps) {
  return (
    <div className="h-full w-full overflow-hidden rounded-lg border border-[var(--border-subtle)]">
      <Editor
        height="100%"
        defaultLanguage="markdown"
        value={value}
        onChange={(val) => onChange(val ?? "")}
        theme="light"
        options={{
          minimap: { enabled: false },
          fontSize: 13.5,
          lineNumbers: "on",
          wordWrap: "on",
          scrollBeyondLastLine: false,
          padding: { top: 14, bottom: 14 },
          automaticLayout: true,
          tabSize: 2,
        }}
        loading={
          <div className="flex h-full items-center justify-center text-xs text-[var(--text-secondary)]">
            Loading Monaco Editor...
          </div>
        }
      />
    </div>
  );
}
