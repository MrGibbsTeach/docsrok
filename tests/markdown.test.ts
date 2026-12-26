import { test } from 'node:test'
import assert from 'node:assert/strict'
import { markdownToHtml } from '../src/lib/documents/markdown-to-html.ts'

test('numbered steps keep their numbers across gaps and sub-lists', () => {
  const html = markdownToHtml('1. One\n\n2. Two\n   - Detail\n3. Three')
  assert.deepEqual([...html.matchAll(/value="(\d+)"/g)].map((m) => m[1]), ['1', '2', '3'])
  assert.match(html, /<li class="sub">Detail<\/li>/)
  assert.doesNotMatch(html, /- Detail/)
})
