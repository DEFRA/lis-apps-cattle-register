import { MAX_CALVES } from './limits.js'

describe('MAX_CALVES', () => {
  test('it allows 50 calves in a registration', () => {
    // Arrange
    // Act
    // Assert
    expect(MAX_CALVES).toBe(50)
  })
})
