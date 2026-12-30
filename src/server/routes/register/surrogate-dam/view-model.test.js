import { buildViewModel } from './view-model.js'

const request = {
  params: {
    cph: '10/081/1234',
    submissionId: '7ZK-M3Q-A9D',
    animalId: 'UK123456301550'
  }
}
const CALF_EAR_TAG = 'UK123456301550'
const EMPTY = { geneticDamEarTagNumber: '', surrogateDamEarTagNumber: '' }

describe('buildViewModel()', () => {
  test('it builds the page about the calf with no errors', () => {
    // Arrange
    const options = {
      request,
      calfEarTagNumber: CALF_EAR_TAG,
      values: EMPTY,
      earTagItems: []
    }

    // Act
    const result = buildViewModel(options)

    // Assert
    expect(result).toEqual({
      pageTitle: 'Genetic and surrogate dam details',
      heading: 'Genetic and surrogate dam details',
      calfEarTagNumber: 'UK 123456 301550',
      backLinkHref:
        '/holdings/10/081/1234/cattle/register/7ZK-M3Q-A9D/calves/UK123456301550/dam-details',
      formAction:
        '/holdings/10/081/1234/cattle/register/7ZK-M3Q-A9D/calves/UK123456301550/surrogate-dam',
      values: EMPTY,
      earTagItems: [],
      errorList: [],
      fieldErrors: {}
    })
  })

  test("it shows the answers and offers the holding's dams", () => {
    // Arrange
    const values = {
      geneticDamEarTagNumber: 'UK123456501100',
      surrogateDamEarTagNumber: 'UK200000000007'
    }
    const options = {
      request,
      calfEarTagNumber: CALF_EAR_TAG,
      values,
      earTagItems: ['UK200000000007', 'UK200000000008']
    }

    // Act
    const result = buildViewModel(options)

    // Assert
    expect(result.values).toEqual(values)
    expect(result.earTagItems).toEqual(['UK200000000007', 'UK200000000008'])
  })

  test('it lists the errors in order, marking the title', () => {
    // Arrange
    const options = {
      request,
      calfEarTagNumber: CALF_EAR_TAG,
      values: EMPTY,
      earTagItems: [],
      errors: [{ field: 'surrogateDamEarTagNumber', code: 'required' }]
    }

    // Act
    const result = buildViewModel(options)

    // Assert
    expect(result.pageTitle).toBe('Error: Genetic and surrogate dam details')
    expect(result.errorList).toEqual([
      {
        text: 'Enter the ear tag number of the surrogate dam',
        href: '#surrogateDamEarTagNumber'
      }
    ])
    expect(result.fieldErrors).toEqual({
      surrogateDamEarTagNumber: {
        text: 'Enter the ear tag number of the surrogate dam'
      }
    })
  })

  test('it does not show again a surrogate dam ear tag number of more than 256 characters', () => {
    // Arrange
    const options = {
      request,
      calfEarTagNumber: CALF_EAR_TAG,
      values: { ...EMPTY, surrogateDamEarTagNumber: '9'.repeat(257) },
      earTagItems: []
    }

    // Act
    const result = buildViewModel(options)

    // Assert
    expect(result.values.surrogateDamEarTagNumber).toBe('')
  })

  test('it does not show again a genetic dam ear tag number of more than 256 characters', () => {
    // Arrange
    const options = {
      request,
      calfEarTagNumber: CALF_EAR_TAG,
      values: {
        geneticDamEarTagNumber: '9'.repeat(257),
        surrogateDamEarTagNumber: 'UK200000000007'
      },
      earTagItems: [],
      errors: [{ field: 'geneticDamEarTagNumber', code: 'tooLong' }]
    }

    // Act
    const result = buildViewModel(options)

    // Assert
    expect(result.values).toEqual({
      geneticDamEarTagNumber: '',
      surrogateDamEarTagNumber: 'UK200000000007'
    })
  })

  test.each([
    [
      'geneticDamEarTagNumber',
      'tooLong',
      'Genetic dam ear tag number must be 15 characters or fewer'
    ],
    [
      'surrogateDamEarTagNumber',
      'required',
      'Enter the ear tag number of the surrogate dam'
    ],
    [
      'surrogateDamEarTagNumber',
      'tooLong',
      'Surrogate dam ear tag number must be 15 characters or fewer'
    ],
    [
      'surrogateDamEarTagNumber',
      'notOnHolding',
      'Enter the ear tag number of a dam on this holding'
    ],
    [
      'surrogateDamEarTagNumber',
      'under15Months',
      'The dam appears to be under 15-months old'
    ],
    [
      'surrogateDamEarTagNumber',
      'over20Years',
      'The surrogate dam appears to be over 20 years old'
    ],
    [
      'surrogateDamEarTagNumber',
      'calvedIn240Days',
      'The dam appears to have given birth in the past 240 days.'
    ],
    [
      'surrogateDamEarTagNumber',
      'twoCalvesIn240Days',
      'The dam appears to have already given birth to two or more calves within the last 240 days.'
    ],
    [
      'surrogateDamEarTagNumber',
      'sameAsGeneticDam',
      'The genetic dam and surrogate dam ear tag numbers cannot be the same'
    ]
  ])('it words %s %s', (field, code, expected) => {
    // Arrange
    const options = {
      request,
      calfEarTagNumber: CALF_EAR_TAG,
      values: EMPTY,
      earTagItems: [],
      errors: [{ field, code }]
    }

    // Act
    const result = buildViewModel(options)

    // Assert
    expect(result.errorList.map(({ text }) => text)).toEqual([expected])
    expect(result.fieldErrors).toEqual({ [field]: { text: expected } })
  })

  test.each([
    ['an unknown code', { field: 'surrogateDamEarTagNumber', code: 'unknown' }],
    [
      'a code of the other field',
      { field: 'geneticDamEarTagNumber', code: 'sameAsGeneticDam' }
    ],
    ['an unknown field', { field: 'dam', code: 'required' }],
    [
      'an inherited property name',
      { field: 'geneticDamEarTagNumber', code: 'toString' }
    ]
  ])('it throws for %s', (_description, unworded) => {
    // Arrange
    const options = {
      request,
      calfEarTagNumber: CALF_EAR_TAG,
      values: EMPTY,
      earTagItems: [],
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
