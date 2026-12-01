import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CodeBlockProps {
  title: string;
  description: string;
  language: string;
  code: string;
}

const PYTHON_KEYWORDS = new Set([
  'import', 'from', 'as', 'def', 'class', 'return', 'if', 'elif', 'else',
  'for', 'in', 'while', 'with', 'try', 'except', 'raise', 'async', 'await',
  'yield', 'lambda', 'pass', 'break', 'continue', 'assert', 'and', 'or', 'not',
  'is', 'None', 'True', 'False', 'super',
]);

const BUILTINS = new Set([
  'int', 'float', 'str', 'bool', 'list', 'dict', 'set', 'tuple', 'len',
  'range', 'enumerate', 'zip', 'max', 'min', 'sum', 'round', 'print',
  'isinstance', 'sorted', 'reversed', 'open', 'hash', 'any', 'all',
]);

function highlightPythonLine(line: string): React.ReactNode[] {
  const commentIdx = (() => {
    let inSingle = false;
    let inDouble = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === "'" && !inDouble && line[i - 1] !== '\\') inSingle = !inSingle;
      else if (ch === '"' && !inSingle && line[i - 1] !== '\\') inDouble = !inDouble;
      else if (ch === '#' && !inSingle && !inDouble) return i;
    }
    return -1;
  })();

  const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
  const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : '';

  const tokens: React.ReactNode[] = [];
  const tokenRegex = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|@\w+|\b\d+(?:\.\d+)?(?:e-?\d+)?\b|\b[A-Za-z_]\w*\b)/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(codePart)) !== null) {
    if (match.index > lastIdx) {
      tokens.push(codePart.slice(lastIdx, match.index));
    }
    const tok = match[0];
    if (tok.startsWith('"') || tok.startsWith("'")) {
      tokens.push(<span key={match.index} className="text-emerald-700">{tok}</span>);
    } else if (tok.startsWith('@')) {
      tokens.push(<span key={match.index} className="text-amber-700 font-medium">{tok}</span>);
    } else if (/^\d/.test(tok)) {
      tokens.push(<span key={match.index} className="text-orange-600">{tok}</span>);
    } else if (PYTHON_KEYWORDS.has(tok)) {
      tokens.push(<span key={match.index} className="text-violet-700 font-medium">{tok}</span>);
    } else if (BUILTINS.has(tok)) {
      tokens.push(<span key={match.index} className="text-sky-700">{tok}</span>);
    } else {
      tokens.push(<span key={match.index} className="text-slate-800">{tok}</span>);
    }
    lastIdx = tokenRegex.lastIndex;
  }

  if (lastIdx < codePart.length) {
    tokens.push(codePart.slice(lastIdx));
  }

  if (commentPart) {
    tokens.push(
      <span key="comment" className="text-slate-400 italic">
        {commentPart}
      </span>
    );
  }

  return tokens.length > 0 ? tokens : [' '];
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  title,
  description,
  language,
  code,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback
      const ta = document.createElement('textarea');
      ta.value = code;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const lines = code.split('\n');

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
      <div className="flex items-start justify-between gap-3 px-4 py-3 bg-slate-50/80 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-semibold text-slate-900">{title}</h4>
            <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-slate-200/70 text-slate-600 uppercase">
              {language}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">{description}</p>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors shrink-0 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span className="text-emerald-700">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Code</span>
            </>
          )}
        </button>
      </div>

      <div className="overflow-x-auto thin-scrollbar bg-[#FAFAFC] p-4">
        <pre className="font-mono text-[12.5px] leading-relaxed">
          <code>
            {lines.map((line, idx) => (
              <div key={idx} className="table-row">
                <span className="table-cell select-none pr-4 text-right text-[11px] text-slate-400 w-7">
                  {idx + 1}
                </span>
                <span className="table-cell whitespace-pre">
                  {highlightPythonLine(line)}
                </span>
              </div>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
};
