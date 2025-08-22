import React, { useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";
import { normalizeMarkdown } from "../utils/markdownNormalize";

interface MarkdownRendererProps {
  content: string;
  className?: string;
  /** Set true only while STREAMING partial text; false for finalized markdown. */
  preserveWhitespace?: boolean;
}

export default function MarkdownRenderer({
  content,
  className = "",
  preserveWhitespace = false,
}: MarkdownRendererProps) {
  const normalized = useMemo(() => normalizeMarkdown(content), [content]);

  return (
    <div
      className={[
        "prose prose-sm max-w-none",
        preserveWhitespace ? "whitespace-pre-wrap" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkBreaks]}
        components={{
          // Paragraphs
          p: (props) => (
            <p className="text-foreground leading-relaxed my-3" {...props} />
          ),

          // Emphasis
          strong: (props) => (
            <strong className="font-semibold text-foreground" {...props} />
          ),
          em: (props) => <em className="italic text-foreground" {...props} />,

          // Headings
          h1: (props) => (
            <h1
              className="text-2xl font-bold text-foreground mb-4 mt-6"
              {...props}
            />
          ),
          h2: (props) => (
            <h2
              className="text-xl font-bold text-foreground mb-3 mt-5"
              {...props}
            />
          ),
          h3: (props) => (
            <h3
              className="text-lg font-semibold text-foreground mb-2 mt-4"
              {...props}
            />
          ),
          h4: (props) => (
            <h4
              className="text-base font-semibold text-foreground mb-2 mt-3"
              {...props}
            />
          ),

          // Lists
          ul: (props) => (
            <ul
              className="list-disc mb-4 space-y-1 text-foreground pl-5"
              {...props}
            />
          ),
          ol: (props) => (
            <ol
              className="list-decimal mb-4 space-y-1 text-foreground pl-5"
              {...props}
            />
          ),
          li: (props) => <li className="text-foreground" {...props} />,

          // Links
          a: (props) => (
            <a
              className="text-primary hover:text-primary-dark underline transition-colors"
              target="_blank"
              rel="noopener noreferrer"
              {...props}
            />
          ),

          // Blockquotes
          blockquote: (props) => (
            <blockquote
              className="border-l-4 border-gray-light pl-4 italic text-muted my-4"
              {...props}
            />
          ),

          // Code
          code: ({ className, children, ...props }: any) => {
            const match = /language-(\w+)/.exec(className || "");
            const isInline = !match;

            if (isInline) {
              return (
                <code
                  className="bg-gray-light text-foreground px-1.5 py-0.5 rounded text-sm font-mono"
                  {...props}
                >
                  {children}
                </code>
              );
            }

            return (
              <pre className="bg-gray-dark text-gray-light p-4 rounded-lg overflow-x-auto my-4 text-sm font-mono">
                <code {...props}>{children}</code>
              </pre>
            );
          },

          // Tables
          table: (props) => (
            <div className="overflow-x-auto my-4">
              <table
                className="min-w-full border border-gray-light rounded-lg"
                {...props}
              />
            </div>
          ),
          thead: (props) => <thead className="bg-gray-light" {...props} />,
          tbody: (props) => (
            <tbody className="divide-y divide-gray-light" {...props} />
          ),
          tr: (props) => (
            <tr className="hover:bg-gray-light transition-colors" {...props} />
          ),
          th: (props) => (
            <th
              className="px-4 py-2 text-left font-semibold text-foreground"
              {...props}
            />
          ),
          td: (props) => (
            <td className="px-4 py-2 text-foreground" {...props} />
          ),

          // HR
          hr: (props) => <hr className="border-gray-light my-6" {...props} />,
        }}
      >
        {normalized}
      </ReactMarkdown>
    </div>
  );
}
