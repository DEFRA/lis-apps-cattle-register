import { describe, expect, test } from 'vitest'

import { getMessage } from './messages.js'

describe('getMessage()', () => {
  test('it gives the wording for no option chosen', () => {
    // Arrange
    const result = { field: 'startOrContinue', code: 'required' }

    // Act
    const text = getMessage(result)

    // Assert
    expect(text).toBe(
      'Select if you want to start a new registration or continue your draft registration'
    )
  })

  test.each([
    ['an unknown field', { field: 'damType', code: 'required' }],
    ['an unknown code', { field: 'startOrContinue', code: 'unknown' }],
    [
      'an inherited property name',
      { field: 'startOrContinue', code: 'toString' }
    ]
  ])('it throws for %s', (_description, result) => {
    // Arrange
    let error

    // Act
    try {
      getMessage(result)
    } catch (e) {
      error = e
    }

    // Assert
    expect(error).toBeInstanceOf(Error)
    expect(error.message).toBe(`No message for ${result.field} ${result.code}`)
  })
})
