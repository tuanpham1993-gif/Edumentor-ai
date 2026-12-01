import { useState } from 'react';
import TutorBotIcon from './TutorBotIcon.jsx';
import SuggestedPrompts from './SuggestedPrompts.jsx';
import styles from '../styles/TutorMessage.module.css';

/**
 * Hiển thị một khối code có nút copy
 */
function CodeBlock({ code, language = '' }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={styles.codeBlockWrapper}>
      <div className={styles.codeHeader}>
        <span className={styles.codeLang}>{language || 'code'}</span>
        <button
          type="button"
          className={styles.copyBtn}
          onClick={handleCopy}
          title="Sao chép mã"
        >
          {copied ? '✓ Đã chép' : 'Sao chép'}
        </button>
      </div>
      <pre className={styles.preCode}>
        <code>{code}</code>
      </pre>
    </div>
  );
}

/**
 * Parser đơn giản để render markdown, code blocks và văn bản
 */
function FormattedContent({ content }) {
  if (!content) return null;

  // Tách các khối mã ```...```
  const parts = [];
  const codeBlockRegex = /```([a-zA-Z0-9_-]*)\n?([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      parts.push({
        type: 'text',
        value: content.substring(lastIndex, match.index),
      });
    }
    parts.push({
      type: 'code',
      language: match[1] || 'python',
      code: match[2]?.trim(),
    });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < content.length) {
    parts.push({
      type: 'text',
      value: content.substring(lastIndex),
    });
  }

  return (
    <div className={styles.formattedBody}>
      {parts.map((part, idx) => {
        if (part.type === 'code') {
          return <CodeBlock key={idx} code={part.code} language={part.language} />;
        }

        // Render đoạn text với format dòng, gạch đầu dòng và in đậm
        const lines = part.value.split('\n');
        return (
          <div key={idx} className={styles.textBlock}>
            {lines.map((line, lIdx) => {
              const trimmed = line.trim();
              if (!trimmed) return <div key={lIdx} className={styles.spacer} />;

              // Định dạng tiêu đề dạng #, ##, ###
              if (trimmed.startsWith('### ')) {
                return (
                  <h4 key={lIdx} className={styles.heading4}>
                    {renderInlineFormatted(trimmed.replace(/^###\s+/, ''))}
                  </h4>
                );
              }
              if (trimmed.startsWith('## ') || trimmed.startsWith('# ')) {
                return (
                  <h3 key={lIdx} className={styles.heading3}>
                    {renderInlineFormatted(trimmed.replace(/^#+\s+/, ''))}
                  </h3>
                );
              }

              // Định dạng danh sách - hoặc *
              if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
                return (
                  <li key={lIdx} className={styles.listItem}>
                    {renderInlineFormatted(trimmed.substring(2))}
                  </li>
                );
              }

              return (
                <p key={lIdx} className={styles.paragraph}>
                  {renderInlineFormatted(line)}
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Xử lý in đậm **text**, inline code `code`, và link [text](url) hoặc URL thuần
 */
function renderInlineFormatted(text) {
  if (!text) return null;

  // Regex nhận diện:
  // 1. `inline code`
  // 2. **in đậm**
  // 3. [Tên liên kết](http(s)://...)
  // 4. URL thuần http(s)://...
  const tokenRegex = /(`[^`]+`|\*\*[^*]+\*\*|\[(?:[^\]]+)\]\((?:https?:\/\/[^\s)]+)\)|https?:\/\/[^\s<]+[^<.,:;"')\]\s])/g;

  const parts = [];
  let lastIndex = 0;
  let match;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({
        type: 'text',
        value: text.substring(lastIndex, match.index),
      });
    }

    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      parts.push({
        type: 'code',
        value: token.slice(1, -1),
      });
    } else if (token.startsWith('**') && token.endsWith('**')) {
      parts.push({
        type: 'bold',
        value: token.slice(2, -2),
      });
    } else if (token.startsWith('[') && token.includes('](')) {
      const linkMatch = token.match(/^\[(.*?)\]\((https?:\/\/[^\s)]+)\)$/);
      if (linkMatch) {
        parts.push({
          type: 'link',
          text: linkMatch[1] || linkMatch[2],
          href: linkMatch[2],
        });
      } else {
        parts.push({
          type: 'text',
          value: token,
        });
      }
    } else if (token.startsWith('http://') || token.startsWith('https://')) {
      parts.push({
        type: 'link',
        text: token,
        href: token,
      });
    } else {
      parts.push({
        type: 'text',
        value: token,
      });
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push({
      type: 'text',
      value: text.substring(lastIndex),
    });
  }

  return parts.map((part, i) => {
    if (part.type === 'code') {
      return (
        <code key={i} className={styles.inlineCode}>
          {part.value}
        </code>
      );
    }
    if (part.type === 'bold') {
      return <strong key={i}>{part.value}</strong>;
    }
    if (part.type === 'link') {
      return (
        <a
          key={i}
          href={part.href}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.messageLink}
        >
          {part.text}
        </a>
      );
    }
    return part.value;
  });
}

/**
 * Component hiển thị một bong bóng tin nhắn (User hoặc AI Tutor)
 */
export default function TutorMessageItem({
  message,
  onSelectPrompt,
  isLatestAssistant = false,
}) {
  const isUser = message.role === 'user';

  // Trích xuất content và suggestions từ chuỗi JSON nếu là assistant
  let displayContent = message.content;
  let suggestions = [];

  if (!isUser && typeof message.content === 'string') {
    const raw = message.content.trim();
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        if (parsed.answer) displayContent = parsed.answer;
        if (Array.isArray(parsed.suggestions)) suggestions = parsed.suggestions;
      }
    } catch {
      // Trường hợp chuỗi có bọc markdown code fence ```json ... ``` hoặc có text thừa
      const fenceMatch = raw.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
      const jsonCandidate = fenceMatch ? fenceMatch[1] : (raw.match(/(\{[\s\S]*\})/) ? raw.match(/(\{[\s\S]*\})/) [1] : null);
      if (jsonCandidate) {
        try {
          const parsed = JSON.parse(jsonCandidate.trim());
          if (parsed && typeof parsed === 'object') {
            if (parsed.answer) displayContent = parsed.answer;
            if (Array.isArray(parsed.suggestions)) suggestions = parsed.suggestions;
          }
        } catch {
          // Giữ nguyên text thuần nếu không thể bóc tách JSON
        }
      }
    }
  }

  // Trường hợp assistant_message truyền trực tiếp object
  if (!isUser && typeof message.content === 'object' && message.content !== null) {
    displayContent = message.content.answer || '';
    suggestions = message.content.suggestions || [];
  }

  return (
    <div className={`${styles.messageRow} ${isUser ? styles.userRow : styles.assistantRow}`}>
      {/* Icon avatar AI Tutor nếu là tin nhắn của assistant */}
      {!isUser && (
        <div className={styles.avatarCol}>
          <TutorBotIcon size={28} />
        </div>
      )}

      <div className={styles.bubbleCol}>
        <div className={`${styles.bubble} ${isUser ? styles.userBubble : styles.assistantBubble}`}>
          <FormattedContent content={displayContent} />
        </div>

        {/* Gợi ý Suggested Prompts chỉ hiển thị cho tin nhắn của AI Tutor */}
        {!isUser && suggestions.length > 0 && onSelectPrompt && (
          <SuggestedPrompts
            suggestions={suggestions}
            onSelectPrompt={onSelectPrompt}
          />
        )}
      </div>
    </div>
  );
}
