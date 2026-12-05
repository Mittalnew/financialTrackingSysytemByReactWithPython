import { describe, expect, it } from 'vitest'
import { guessCategory, parseStatement } from './statement'

describe('parseStatement', () => {
  it('reads date, description, and signed amount', () => {
    const csv = `date,description,amount
2026-11-03,Swiggy dinner,-650
05/11/2026,Uber to office,-240
2026-11-01,November salary,90000`
    expect(parseStatement(csv)).toEqual([
      { date: '2026-11-03', title: 'Swiggy dinner', category: 'Food', type: 'expense', amount: 650 },
      { date: '2026-11-05', title: 'Uber to office', category: 'Travel', type: 'expense', amount: 240 },
      { date: '2026-11-01', title: 'November salary', category: 'Salary', type: 'income', amount: 90000 },
    ])
  })

  it('works without a header when the first row is a transaction', () => {
    const csv = `2026-11-10,Amazon order,-1200
11-11-2026,Local store,-450`
    expect(parseStatement(csv)).toEqual([
      { date: '2026-11-10', title: 'Amazon order', category: 'Shopping', type: 'expense', amount: 1200 },
      { date: '2026-11-11', title: 'Local store', category: 'Shopping', type: 'expense', amount: 450 },
    ])
  })

  it('returns an empty list for blank input', () => {
    expect(parseStatement('')).toEqual([])
    expect(parseStatement('date,description,amount\n')).toEqual([])
  })

  it('skips rows that are missing a date or amount', () => {
    const csv = `date,description,amount
,Broken row,-100
2026-11-12,Ok row,-200
2026-11-13,No amount,`
    expect(parseStatement(csv)).toEqual([
      { date: '2026-11-12', title: 'Ok row', category: 'Shopping', type: 'expense', amount: 200 },
    ])
  })
})

describe('guessCategory', () => {
  it('maps common merchants to categories', () => {
    expect(guessCategory('Zomato lunch')).toBe('Food')
    expect(guessCategory('Ola ride')).toBe('Travel')
    expect(guessCategory('Monthly rent')).toBe('Rent')
    expect(guessCategory('Flipkart sale')).toBe('Shopping')
    expect(guessCategory('Unknown merchant')).toBe('Shopping')
  })
})
