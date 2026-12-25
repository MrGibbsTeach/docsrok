import Anthropic from '@anthropic-ai/sdk'

/**
 * The one place that talks to Claude.
 *
 * MODEL CHECK: models retire on a schedule and a retired ID fails every
 * request. Dates: https://platform.claude.com/docs/en/about-claude/model-deprecations
 * (read 25 Dec 2026: opus-4-5 retires 22 Jan 2027; opus-5-6 not before 21 Dec 2027;
 * opus-5-5 not before 22 Sep 2027).
 */
export const PRIMARY_MODEL = 'claude-opus-5-6'
// Used only when the primary model itself is refused by the API (retired,
// not enabled, or needs a data-retention setting this account lacks).
export const FALLBACK_MODEL = 'claude-opus-5-5'

const MAX_ATTEMPTS = 4
// Thinking counts towards max_tokens on these models, so leave plenty of room:
// the documents themselves run to about 3,500 tokens.
const MAX_TOKENS = 16000
const REQUEST_TIMEOUT_MS = 150_000

type MessagesClient = { messages: Pick<Anthropic['messages'], 'create'> }

const defaultClient = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY ?? 'missing',
  // Retries are handled below; the SDK's own would multiply them.
  maxRetries: 0,
  timeout: REQUEST_TIMEOUT_MS,
})

const defaultSleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

const statusOf = (err: unknown) => (err as { status?: number })?.status

function isRetryable(err: unknown): boolean {
  const status = statusOf(err)
  if (typeof status === 'number') {
    // 429 rate limit, 529 overloaded, and any 5xx are worth another go.
    return status === 408 || status === 409 || status === 429 || status >= 500
  }
  // The SDK's error classes keep the name 'Error', so match on the class.
  return err instanceof Anthropic.APIConnectionError
}

function isModelUnavailable(err: unknown): boolean {
  const status = statusOf(err)
  if (status === 404) return true
  return (
    (status === 400 || status === 403) &&
    /model|retention/i.test(err instanceof Error ? err.message : '')
  )
}

export async function generateMarkdown(
  prompt: string,
  {
    client = defaultClient,
    sleep = defaultSleep,
    deadline = Infinity,
  }: {
    client?: MessagesClient
    sleep?: (ms: number) => Promise<void>
    /** Epoch ms after which no new attempt starts and any open one is cut off. */
    deadline?: number
  } = {}
): Promise<string> {
  let model: string = PRIMARY_MODEL
  let attempt = 1

  for (;;) {
    try {
      const message = await client.messages.create(
        {
          model,
          max_tokens: MAX_TOKENS,
          output_config: { effort: 'low' },
          messages: [{ role: 'user', content: prompt }],
        },
        { timeout: Math.max(1000, Math.min(REQUEST_TIMEOUT_MS, deadline - Date.now())) }
      )

      // Never save half a document or an apology as if it were finished work.
      if (message.stop_reason !== 'end_turn') {
        throw new Error(`Document not completed (stop reason: ${message.stop_reason})`)
      }
      // A thinking block can come first, so select by type and not position.
      const text = message.content
        .map((block) => (block.type === 'text' ? block.text : ''))
        .join('')
        .trim()
      if (!text) throw new Error('Claude returned no text')
      return text
    } catch (err) {
      if (model === PRIMARY_MODEL && isModelUnavailable(err)) {
        console.error(`${PRIMARY_MODEL} unavailable, using ${FALLBACK_MODEL}:`, err)
        model = FALLBACK_MODEL
        continue
      }
      if (attempt >= MAX_ATTEMPTS || !isRetryable(err)) throw err
      const backoff = 1000 * 2 ** (attempt - 1) + Math.floor(Math.random() * 400)
      console.warn(
        `Claude call failed (attempt ${attempt}/${MAX_ATTEMPTS}), retrying in ${backoff}ms`,
        statusOf(err) ?? err
      )
      if (Date.now() + backoff >= deadline) throw err
      attempt++
      await sleep(backoff)
    }
  }
}
