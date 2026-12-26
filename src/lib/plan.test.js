import { test } from 'node:test'
import assert from 'node:assert/strict'
import { courseMap } from '../data/index.js'
import { business, plan } from '../../supabase/functions/_shared/plan.js'

test('the plan names real tracks and a price Razorpay accepts', () => {
  assert.ok(plan.freeTracks.length > 0)
  for (const id of plan.freeTracks) assert.ok(courseMap[id], `no track called ${id}`)
  assert.ok(Number.isInteger(plan.pricePaise) && plan.pricePaise >= 100)
})

test('nothing goes on sale before the seller is named', () => {
  if (!plan.onSale) return
  for (const [detail, value] of Object.entries(business)) assert.ok(value.trim(), `business.${detail} is empty`)
})
