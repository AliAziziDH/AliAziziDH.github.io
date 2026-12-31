const HEADING_TAGS = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6']);

function hasClass(node, className) {
  const cls = node?.properties?.className;
  if (Array.isArray(cls)) {
    return cls.includes(className);
  }
  if (typeof cls === 'string') {
    return cls.split(/\s+/).includes(className);
  }
  return false;
}

function addHeaderScopes(node, section = null) {
  if (!node || !Array.isArray(node.children)) {
    return;
  }

  for (const child of node.children) {
    if (child?.type !== 'element') {
      continue;
    }

    if (child.tagName === 'table') {
      continue;
    }

    if (child.tagName === 'thead' || child.tagName === 'tbody' || child.tagName === 'tfoot') {
      addHeaderScopes(child, child.tagName);
      continue;
    }

    if (child.tagName === 'th') {
      child.properties ??= {};
      const existingScope = child.properties.scope;
      if (existingScope == null || String(existingScope).trim() === '') {
        if (section === 'thead') {
          child.properties.scope = 'col';
        } else if (section === 'tbody') {
          child.properties.scope = 'row';
        }
      }
    }

    addHeaderScopes(child, section);
  }
}

/**
 * Sätteri HAST plugin factory for Astro 7's default Markdown processor.
 * Wraps every Markdown <table> in a focusable scroll region and injects
 * explicit scope attributes on <th> cells.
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
            const parent = ctx.parent(node);
            if (!hasClass(parent, 'table-scroll')) {
              const properties = {
                className: ['table-scroll'],
                role: 'region',
                tabIndex: 0,
              };
              if (lastHeadingId) {
                properties.ariaLabelledBy = lastHeadingId;
              } else {
                properties.ariaLabel = 'Data table';
              }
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
            if (existingScope != null && String(existingScope).trim() !== '') {
              return;
            }
            let cur = ctx.parent(node);
            while (cur && cur.type === 'element') {
              if (cur.tagName === 'thead') {
                ctx.setProperty(node, 'scope', 'col');
                return;
              }
              if (cur.tagName === 'tbody') {
                ctx.setProperty(node, 'scope', 'row');
                return;
              }
              if (cur.tagName === 'table') {
                return;
              }
              cur = ctx.parent(cur);
            }
          }
        },
      },
    };
  };
}

/**
 * Standard rehype/unified HAST plugin for wrapping Markdown tables in a
 * focusable scroll region and injecting explicit scope attributes on <th> cells.
 */
export default function rehypeAccessibleTables() {
  return function transformer(tree) {
    let lastHeadingId = null;

    function walk(node) {
      if (!node || !Array.isArray(node.children)) {
        return;
      }

      for (let i = 0; i < node.children.length; i += 1) {
        const child = node.children[i];
        if (!child || child.type !== 'element') {
          continue;
        }

        if (HEADING_TAGS.has(child.tagName)) {
          const id = child.properties?.id;
          if (typeof id === 'string' && id.trim() !== '') {
            lastHeadingId = id.trim();
          }
        }

        if (child.tagName === 'table') {
          addHeaderScopes(child);

          if (!hasClass(node, 'table-scroll')) {
            const wrapperProperties = {
              className: ['table-scroll'],
              role: 'region',
              tabIndex: 0,
            };

            if (lastHeadingId) {
              wrapperProperties.ariaLabelledBy = lastHeadingId;
            } else {
              wrapperProperties.ariaLabel = 'Data table';
            }

            node.children[i] = {
              type: 'element',
              tagName: 'div',
              properties: wrapperProperties,
              children: [child],
            };
          }
          continue;
        }

        walk(child);
      }
    }

    walk(tree);
  };
}
