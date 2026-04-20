import { useMemo } from "react";

// Simple markdown renderer tailored for engineering output
// Handles: headers, tables, lists, bold, inline code, unit highlighting

export default function Markdown({ text }) {
  const elements = useMemo(() => parseMarkdown(text), [text]);
  return <div className="md">{elements}</div>;
}

function parseMarkdown(text) {
  if (!text) return null;
  const lines = text.split("\n");
  const els = [];
  let inTable = false, tHeaders = [], tRows = [];
  let inList = false, listItems = [];
  let k = 0;

  const flushTable = () => {
    if (tHeaders.length) {
      els.push(
        <div key={k++} className="table-wrap">
          <table>
            <thead>
              <tr>{tHeaders.map((h, i) => <th key={i}>{h.trim()}</th>)}</tr>
            </thead>
            <tbody>
              {tRows.map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => (
                    <td key={ci}><span dangerouslySetInnerHTML={{ __html: fmtCell(cell.trim()) }} /></td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    inTable = false;
    tHeaders = [];
    tRows = [];
  };

  const flushList = () => {
    if (listItems.length) {
      els.push(
        <ul key={k++}>
          {listItems.map((li, i) => <li key={i} dangerouslySetInnerHTML={{ __html: fmtInline(li) }} />)}
        </ul>
      );
    }
    inList = false;
    listItems = [];
  };

  for (const line of lines) {
    // Table row
    if (line.trim().startsWith("|") && line.trim().endsWith("|")) {
      const cells = line.split("|").filter((_, i, a) => i > 0 && i < a.length - 1);
      // Skip separator row
      if (cells.every(c => /^[\s\-:]+$/.test(c))) continue;
      if (inList) flushList();
      if (!inTable) {
        inTable = true;
        tHeaders = cells;
      } else {
        tRows.push(cells);
      }
      continue;
    } else if (inTable) {
      flushTable();
    }

    // List item
    if (/^[-•*]\s/.test(line.trim()) || /^\d+\.\s/.test(line.trim())) {
      if (!inList) inList = true;
      listItems.push(line.trim().replace(/^[-•*]\s+/, "").replace(/^\d+\.\s+/, ""));
      continue;
    } else if (inList) {
      flushList();
    }

    // Headers
    if (line.startsWith("## ")) {
      els.push(<h2 key={k++} dangerouslySetInnerHTML={{ __html: fmtInline(line.slice(3)) }} />);
      continue;
    }
    if (line.startsWith("### ")) {
      els.push(<h3 key={k++} dangerouslySetInnerHTML={{ __html: fmtInline(line.slice(4)) }} />);
      continue;
    }

    // Empty line
    if (line.trim() === "") continue;

    // Paragraph
    els.push(<p key={k++} dangerouslySetInnerHTML={{ __html: fmtInline(line) }} />);
  }

  if (inTable) flushTable();
  if (inList) flushList();

  return els;
}

function fmtInline(text) {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`(.+?)`/g, '<code>$1</code>')
    .replace(/([\d.,]+\s*(?:kg\/thm|t\/tcs|GJ\/t|%|°C|MW|kWh\/t|Nm³\/t|mg\/Nm³|m³\/t|crore|kg CO₂\/tcs|kg\/t|MTPA|daN))/g,
             '<span class="val-highlight">$1</span>');
}

function fmtCell(text) {
  if (!text || text === "...") return '<span style="color:#475569">—</span>';
  if (/^[−-]\d/.test(text)) return `<span class="val-green">${text}</span>`;
  if (/^\+\d/.test(text)) return `<span class="val-amber">${text}</span>`;
  if (/\bACHIEVABLE\b/i.test(text) && !/NOT\s+ACHIEVABLE/i.test(text)) return `<span class="val-green">${fmtInline(text)}</span>`;
  if (/NOT\s+ACHIEVABLE/i.test(text)) return `<span class="val-red">${fmtInline(text)}</span>`;
  if (/\bPASS\b/i.test(text) && !/FAIL/i.test(text)) return `<span class="val-green">${fmtInline(text)}</span>`;
  if (/\bFAIL\b/i.test(text)) return `<span class="val-red">${fmtInline(text)}</span>`;
  if (/\bHIGH\b/i.test(text)) return `<span class="val-amber">${fmtInline(text)}</span>`;
  if (/\bLOW\b/i.test(text)) return `<span class="val-green">${fmtInline(text)}</span>`;
  return fmtInline(text);
}
