import { templateDownload } from '@/lib/template-download'
import { BUILDER_QUOTE_TEMPLATE } from '@/lib/samples/builder-quote-template'

// Built once at deploy time: the content never changes per request.
export const dynamic = 'force-static'

export async function GET() {
  return templateDownload(BUILDER_QUOTE_TEMPLATE)
}
