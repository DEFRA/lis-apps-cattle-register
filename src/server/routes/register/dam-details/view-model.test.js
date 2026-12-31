import { buildViewModel } from './view-model.js'

const request = {
  params: {
    cph: '10/081/1234',
    submissionId: '7ZK-M3Q-A9D',
    animalId: 'UK123456301551'
  }
}
const CALF_PATH =
  '/holdings/10/081/1234/cattle/register/7ZK-M3Q-A9D/calves/UK123456301551'

describe('buildViewModel()', () => {
  test('it builds the page about the calf with no errors', () => {
    // Arrange
    const options = {
      request,
      calfEarTagNumber: 'UK123456301550',
      damType: 'genetic'
    }

    // Act
    const result = buildViewModel(options)

    // Assert
    expect(result).toEqual({
      pageTitle: 'Dam details',
      heading: 'Dam details',
      calfEarTagNumber: 'UK 123456 301550',
      backLinkHref: `${CALF_PATH}/calf-details`,
      formAction: `${CALF_PATH}/dam-details`,
      values: { damType: 'genetic' },
      errorList: [],
      fieldErrors: {}
    })
  })

  test('it lists the error, marking the title', () => {
    // Arrange
    const options = {
      request,
      calfEarTagNumber: 'UK123456301550',
      damType: '',
      errors: [{ field: 'damType', code: 'required' }]
    }

    // Act
    const result = buildViewModel(options)

    // Assert
    expect(result.pageTitle).toBe('Error: Dam details')
    expect(result.errorList).toEqual([
      {
        text: 'Select if the calf was born via a genetic or surrogate dam',
        href: '#damType'
      }
    ])
    expect(result.fieldErrors).toEqual({
      damType: {
        text: 'Select if the calf was born via a genetic or surrogate dam'
      }
    })
  })

  test.each([
    [
      'damType',
      'required',
      'Select if the calf was born via a genetic or surrogate dam'
    ]
  ])('it words %s %s', (field, code, expected) => {
    // Arrange
    const options = {
      request,
      calfEarTagNumber: 'UK123456301550',
      damType: '',
      errors: [{ field, code }]
    }

    // Act
    const result = buildViewModel(options)

    // Assert
    expect(result.errorList.map(({ text }) => text)).toEqual([expected])
    expect(result.fieldErrors).toEqual({ [field]: { text: expected } })
  })

  test.each([
    ['an unknown code', { field: 'damType', code: 'unknown' }],
    ['an unknown field', { field: 'dam', code: 'required' }],
    ['an inherited property name', { field: 'damType', code: 'toString' }]
  ])('it throws for %s', (_description, unworded) => {
    // Arrange
    const options = {
      request,
      calfEarTagNumber: 'UK123456301550',
      damType: '',
      errors: [unworded]
    }
    let error

    // Act
    try {
      buildViewModel(options)
    } catch (e) {
      error = e
    }

    // Assert
    expect(error).toBeInstanceOf(Error)
    expect(error.message).toBe(
      `No copy for cattle.register.error.${unworded.field}.${unworded.code}`
    )
  })
})
