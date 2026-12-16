function Rich({ rich, text }) {
  if (!rich) return text;
  return rich.map((r, i) => {
    let el = r.plain_text;
    const a = r.annotations || {};
    if (a.bold) el = <strong>{el}</strong>;
    if (a.italic) el = <em>{el}</em>;
    if (a.code) el = <code>{el}</code>;
    if (r.href) el = <a href={r.href} target="_blank" rel="noreferrer">{el}</a>;
    return <span key={i}>{el}</span>;
  });
}

export default function NotionBlocks({ blocks }) {
  const out = [];
  let list = null;
  blocks.forEach((b, i) => {
    const isList = b.type === 'bulleted_list_item' || b.type === 'numbered_list_item';
    if (isList) {
      if (!list || list.type !== b.type) {
        list = { type: b.type, items: [] };
        out.push(list);
      }
      list.items.push(b);
      return;
    }
    list = null;
    out.push(b);
  });
  return out.map((b, i) => {
    if (b.items) {
      const Tag = b.type === 'numbered_list_item' ? 'ol' : 'ul';
      return (
        <Tag key={i}>
          {b.items.map((it, j) => (
            <li key={j}><Rich {...it} /></li>
          ))}
        </Tag>
      );
    }
    switch (b.type) {
      case 'heading_1':
      case 'heading_2':
        return <h2 key={i}><Rich {...b} /></h2>;
      case 'heading_3':
        return <h3 key={i}><Rich {...b} /></h3>;
      case 'quote':
      case 'callout':
        return <blockquote key={i}><Rich {...b} /></blockquote>;
      case 'image':
        return (
          <figure key={i} style={{ margin: 0 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={b.url} alt={b.caption || ''} loading="lazy" />
            {b.caption && <figcaption className="small muted">{b.caption}</figcaption>}
          </figure>
        );
      case 'divider':
        return <hr key={i} />;
      default:
        return b.text ? <p key={i}><Rich {...b} /></p> : null;
    }
  });
}
