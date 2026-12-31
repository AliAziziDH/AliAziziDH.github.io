const HEADING_TAGS = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6']);

function hasClass(node, className) {
  const cls = node?.properties?.className;
  if (Array.isArray(cls)) return cls.includes(className);
  if (typeof cls === 'string') return cls.split(/\s+/).includes(className);
  return false;
}

/**
 * Sätteri HAST plugin factory for Astro 7's Markdown processor.
 * Wraps Markdown <table> elements in a focusable scroll region and adds
 * explicit scope attributes to <th> cells.
 */
export function createAccessibleTablesPlugin() {
  return () => {
    let lastHeadingId = null;

    return {
      name: 'accessible-tables',
      element: {
        filter: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'table', 'th'],
        visit(node, ctx) {
          if (HEADING_TAGS.has(node.tagName)) {
            const id = node.properties?.id;
            if (typeof id === 'string' && id.trim() !== '') {
              lastHeadingId = id.trim();
            }
            return;
          }

          if (node.tagName === 'table') {
            if (!hasClass(ctx.parent(node), 'table-scroll')) {
              const properties = {
                className: ['table-scroll'],
                role: 'region',
                tabIndex: 0,
                ...(lastHeadingId
                  ? { ariaLabelledBy: lastHeadingId }
                  : { ariaLabel: 'Data table' }),
              };
              ctx.wrapNode(node, {
                type: 'element',
                tagName: 'div',
                properties,
                children: [],
              });
            }
            return;
          }

          if (node.tagName === 'th') {
            const existingScope = node.properties?.scope;
            if (existingScope != null && String(existingScope).trim() !== '') return;
            for (let cur = ctx.parent(node); cur?.type === 'element'; cur = ctx.parent(cur)) {
              if (cur.tagName === 'thead') {
                ctx.setProperty(node, 'scope', 'col');
                return;
              }
              if (cur.tagName === 'tbody') {
                ctx.setProperty(node, 'scope', 'row');
                return;
              }
              if (cur.tagName === 'table') return;
            }
          }
        },
      },
    };
  };
}
