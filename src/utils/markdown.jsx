import React from 'react';

function renderInlineFormatting(text) {
  const segments = text.split(/(\*\*[^*]+\*\*)/g);
  return segments.map((segment, index) => {
    if (segment.startsWith('**') && segment.endsWith('**') && segment.length > 4) {
      return (
        <strong key={index} className="font-semibold text-slate-900">
          {segment.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={index}>{segment}</React.Fragment>;
  });
}

/**
 * 마크다운 형식의 텍스트(제목, 불릿 목록, 굵은 글씨)를 안전한 React 요소로 변환합니다.
 */
export function MarkdownPreview({ content = '', compact = false }) {
  const lines = content.split('\n');
  const blocks = [];
  let listItems = [];

  const flushList = () => {
    if (listItems.length > 0) {
      blocks.push({ type: 'list', items: listItems });
      listItems = [];
    }
  };

  lines.forEach((rawLine) => {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      return;
    }

    if (line.startsWith('### ')) {
      flushList();
      blocks.push({ type: 'h3', text: line.slice(4) });
    } else if (line.startsWith('## ')) {
      flushList();
      blocks.push({ type: 'h2', text: line.slice(3) });
    } else if (line.startsWith('# ')) {
      flushList();
      blocks.push({ type: 'h2', text: line.slice(2) });
    } else if (line.startsWith('- ') || line.startsWith('• ') || line.startsWith('* ')) {
      listItems.push(line.slice(2));
    } else {
      flushList();
      blocks.push({ type: 'p', text: line });
    }
  });
  flushList();

  return (
    <div className={compact ? 'space-y-2 text-sm text-slate-600' : 'space-y-3 text-sm leading-relaxed text-slate-700'}>
      {blocks.map((block, index) => {
        if (block.type === 'h2') {
          return (
            <h4
              key={index}
              className={compact ? 'font-bold text-slate-800' : 'pt-1 text-base font-bold text-slate-900'}
            >
              {renderInlineFormatting(block.text)}
            </h4>
          );
        }
        if (block.type === 'h3') {
          return (
            <h5 key={index} className="font-semibold text-slate-800">
              {renderInlineFormatting(block.text)}
            </h5>
          );
        }
        if (block.type === 'list') {
          return (
            <ul key={index} className="list-disc space-y-1 pl-5">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx}>{renderInlineFormatting(item)}</li>
              ))}
            </ul>
          );
        }
        return <p key={index}>{renderInlineFormatting(block.text)}</p>;
      })}
    </div>
  );
}
