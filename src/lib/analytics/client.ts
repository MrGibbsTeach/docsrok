/** Fire-and-forget document events from the browser. */
export function trackDocumentEvent(event: 'document_viewed' | 'document_printed', docType: string) {
  void fetch('/api/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ event, doc_type: docType }),
    keepalive: true,
  }).catch(() => {})
}
