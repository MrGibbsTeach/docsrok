import { test } from 'node:test'
import assert from 'node:assert/strict'
import { generateMarkdown, PRIMARY_MODEL, FALLBACK_MODEL } from '../src/lib/documents/claude.ts'

type Reply = { stop_reason?: string; content?: unknown[] } | Error

function fake(replies: Reply[]) {
  const models: string[] = []
  const client = {
    messages: {
      create: async (body: { model: string }) => {
        models.push(body.model)
        const reply = replies.shift()
        if (reply instanceof Error) throw reply
        return { stop_reason: 'end_turn', content: [{ type: 'text', text: '# Doc' }], ...reply }
      },
    },
  }
  return { models, options: { client: client as never, sleep: async () => {} } }
}
const apiError = (status: number, message = 'error') => Object.assign(new Error(message), { status })

test('skips the thinking block that comes before the text', async () => {
  const f = fake([{ content: [{ type: 'thinking', thinking: 'hmm' }, { type: 'text', text: '# Doc\n' }] }])
  assert.equal(await generateMarkdown('p', f.options), '# Doc')
  assert.deepEqual(f.models, [PRIMARY_MODEL])
})

test('rejects cut-off, refused and empty output instead of saving it', async () => {
  await assert.rejects(generateMarkdown('p', fake([{ stop_reason: 'max_tokens' }]).options), /max_tokens/)
  await assert.rejects(generateMarkdown('p', fake([{ stop_reason: 'refusal' }]).options), /refusal/)
  await assert.rejects(generateMarkdown('p', fake([{ content: [] }]).options), /no text/)
})

test('retries when overloaded, then gives up', async () => {
  const ok = fake([apiError(529), apiError(429), {}])
  assert.equal(await generateMarkdown('p', ok.options), '# Doc')
  const down = fake([529, 529, 529, 529, 529].map((s) => apiError(s)))
  await assert.rejects(generateMarkdown('p', down.options))
  assert.equal(down.models.length, 4)
})

test('does not retry past the deadline', async () => {
  const f = fake([apiError(529), {}])
  await assert.rejects(generateMarkdown('p', { ...f.options, deadline: Date.now() + 10 }))
  assert.equal(f.models.length, 1)
})

test('falls back when the model is retired or blocked, not on other bad requests', async () => {
  const retired = fake([apiError(404, 'model: not found'), {}])
  await generateMarkdown('p', retired.options)
  assert.deepEqual(retired.models, [PRIMARY_MODEL, FALLBACK_MODEL])
  const retention = fake([apiError(400, 'requires 30-day data retention'), {}])
  await generateMarkdown('p', retention.options)
  assert.deepEqual(retention.models, [PRIMARY_MODEL, FALLBACK_MODEL])
  const billing = fake([apiError(400, 'credit balance is too low'), {}])
  await assert.rejects(generateMarkdown('p', billing.options), /credit/)
  assert.equal(billing.models.length, 1)
})
