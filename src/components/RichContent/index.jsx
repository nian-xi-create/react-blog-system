/**
 * 轻量富文本渲染组件
 * ------------------------------------------------------------
 * 写文章页用工具栏插入简单的 Markdown 标记，这里负责把它们渲染成
 * 标题、引用、列表、加粗等真实排版，避免正文只是一整段纯文字。
 *
 * 支持：
 *   ## 二级标题 / ### 三级标题
 *   > 引用
 *   - 无序列表 / 1. 有序列表
 *   --- 分割线
 *   **加粗**  *斜体*  `行内代码`  [文字](链接)
 */
import './index.css';

/** 行内标记解析：加粗、斜体、行内代码、链接 */
function renderInline(text, keyPrefix) {
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  const parts = text.split(pattern).filter((part) => part !== '');

  return parts.map((part, index) => {
    const key = `${keyPrefix}-${index}`;

    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={key}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={key}>{part.slice(1, -1)}</code>;
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return <em key={key}>{part.slice(1, -1)}</em>;
    }

    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      return (
        <a key={key} href={link[2]} target="_blank" rel="noreferrer">
          {link[1]}
        </a>
      );
    }

    return <span key={key}>{part}</span>;
  });
}

/** 把正文按行拆成块级元素：标题 / 引用 / 列表 / 分割线 / 段落 */
function parseBlocks(content = '') {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let listBuffer = null;

  const flushList = () => {
    if (listBuffer) {
      blocks.push(listBuffer);
      listBuffer = null;
    }
  };

  lines.forEach((rawLine) => {
    const line = rawLine.trim();

    if (!line) {
      flushList();
      return;
    }
    if (line === '---') {
      flushList();
      blocks.push({ type: 'divider' });
      return;
    }
    if (line.startsWith('### ')) {
      flushList();
      blocks.push({ type: 'h3', text: line.slice(4) });
      return;
    }
    if (line.startsWith('## ')) {
      flushList();
      blocks.push({ type: 'h2', text: line.slice(3) });
      return;
    }
    if (line.startsWith('> ')) {
      flushList();
      blocks.push({ type: 'quote', text: line.slice(2) });
      return;
    }

    const ordered = line.match(/^(\d+)\.\s+(.*)$/);
    if (ordered) {
      if (!listBuffer || listBuffer.type !== 'ol') {
        flushList();
        listBuffer = { type: 'ol', items: [] };
      }
      listBuffer.items.push(ordered[2]);
      return;
    }
    if (/^[-*]\s+/.test(line)) {
      if (!listBuffer || listBuffer.type !== 'ul') {
        flushList();
        listBuffer = { type: 'ul', items: [] };
      }
      listBuffer.items.push(line.replace(/^[-*]\s+/, ''));
      return;
    }

    flushList();
    blocks.push({ type: 'p', text: line });
  });

  flushList();
  return blocks;
}

export default function RichContent({ content = '', className = '' }) {
  const blocks = parseBlocks(content);

  if (blocks.length === 0) {
    return <p className="rich-content-empty">暂无正文内容</p>;
  }

  return (
    <div className={`rich-content ${className}`.trim()}>
      {blocks.map((block, index) => {
        const key = `block-${index}`;

        switch (block.type) {
          case 'h2':
            return <h2 key={key}>{renderInline(block.text, key)}</h2>;
          case 'h3':
            return <h3 key={key}>{renderInline(block.text, key)}</h3>;
          case 'quote':
            return (
              <blockquote key={key}>{renderInline(block.text, key)}</blockquote>
            );
          case 'divider':
            return <hr key={key} />;
          case 'ul':
            return (
              <ul key={key}>
                {block.items.map((item, i) => (
                  <li key={`${key}-${i}`}>{renderInline(item, `${key}-${i}`)}</li>
                ))}
              </ul>
            );
          case 'ol':
            return (
              <ol key={key}>
                {block.items.map((item, i) => (
                  <li key={`${key}-${i}`}>{renderInline(item, `${key}-${i}`)}</li>
                ))}
              </ol>
            );
          default:
            return <p key={key}>{renderInline(block.text, key)}</p>;
        }
      })}
    </div>
  );
}
