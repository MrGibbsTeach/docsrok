import { templateDownload } from '@/lib/template-download'
import { VARIATION_FORM } from '@/lib/samples/free-templates'

// Built once at deploy time: the content never changes per request.
export const dynamic = 'force-static'

export async function GET() {
  return templateDownload(VARIATION_FORM)
}
