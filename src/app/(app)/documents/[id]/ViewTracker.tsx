'use client'

import { useEffect, useRef } from 'react'
import { trackDocumentEvent } from '@/lib/analytics/client'

export default function ViewTracker({ docType }: { docType: string }) {
  const sent = useRef(false)
  useEffect(() => {
    if (sent.current) return
    sent.current = true
    trackDocumentEvent('document_viewed', docType)
  }, [docType])
  return null
}
