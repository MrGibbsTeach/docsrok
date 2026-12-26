/** Typography for rendered documents (signed-in viewer and public sample). */
export const DOC_CONTENT_CSS = `
        .doc-content h1 { font-size: 1.5rem; font-weight: 700; margin: 1.5rem 0 0.5rem; color: #111827; }
        .doc-content h2 { font-size: 1.2rem; font-weight: 700; margin: 1.25rem 0 0.4rem; color: #1f2937; border-bottom: 1px solid #e5e7eb; padding-bottom: 4px; }
        .doc-content h3 { font-size: 1rem; font-weight: 700; margin: 1rem 0 0.3rem; color: #374151; }
        .doc-content h4 { font-size: 0.9rem; font-weight: 600; margin: 0.75rem 0 0.25rem; color: #374151; }
        .doc-content p { margin: 0 0 0.75rem; line-height: 1.65; }
        .doc-content ul, .doc-content ol { margin: 0 0 0.75rem 1.5rem; }
        .doc-content ul { list-style: disc; }
        .doc-content ol { list-style: decimal; }
        .doc-content li.sub { margin-left: 1.25rem; list-style: circle; }
        .doc-content h1, .doc-content h2, .doc-content h3, .doc-content h4 { break-after: avoid; }
        .doc-content tr { break-inside: avoid; }
        .doc-content li { margin-bottom: 0.25rem; line-height: 1.6; }
        .doc-content hr { border: none; border-top: 1px solid #e5e7eb; margin: 1.5rem 0; }
        .doc-content blockquote { border-left: 4px solid #ea580c; padding: 0.5rem 1rem; margin: 1rem 0; background: #fff7ed; border-radius: 0 6px 6px 0; color: #92400e; font-weight: 500; }
        .doc-content blockquote p { margin: 0; }
        .doc-content code { background: #f3f4f6; border: 1px solid #e5e7eb; border-radius: 3px; padding: 1px 5px; font-size: 0.85em; font-family: monospace; }
        .doc-content table { width: 100%; border-collapse: collapse; margin: 0.75rem 0 1.25rem; font-size: 0.85rem; }
        .doc-content th { background: #f3f4f6; font-weight: 600; text-align: left; padding: 8px 10px; border: 1px solid #d1d5db; color: #374151; }
        .doc-content td { padding: 7px 10px; border: 1px solid #d1d5db; vertical-align: top; line-height: 1.5; }
        .doc-content tr:nth-child(even) td { background: #f9fafb; }
        .doc-content .cb { font-size: 1.1em; }
        .doc-content .cb-checked { color: #16a34a; }
        .doc-content a { color: #ea580c; }
`
