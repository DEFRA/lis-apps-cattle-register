import { buildViewModel } from './view-model.js'

const request = {
  params: {
    cph: '10/081/1234',
    submissionId: '7ZK-M3Q-A9D',
    animalId: 'UK123456301550'
  }
}
const CALF_EAR_TAG = 'UK123456301550'

describe('buildViewModel()', () => {
  test('it builds the page about the calf with no errors', () => {
    // Arrange
    const options = {
      request,
      calfEarTagNumber: CALF_EAR_TAG,
      geneticDamEarTagNumber: '',
      earTagItems: []
    }

    // Act
    const result = buildViewModel(options)

    // Assert
    expect(result).toEqual({
      pageTitle: 'Genetic dam details',
      heading: 'Genetic dam details',
      calfEarTagNumber: 'UK 123456 301550',
      backLinkHref:
        '/holdings/10/081/1234/cattle/register/7ZK-M3Q-A9D/calves/UK123456301550/dam-details',
      formAction:
        '/holdings/10/081/1234/cattle/register/7ZK-M3Q-A9D/calves/UK123456301550/genetic-dam',
      values: { geneticDamEarTagNumber: '' },
      earTagItems: [],
      errorList: [],
      fieldErrors: {}
    })
  })

  test("it offers the holding's dams", () => {
    // Arrange
    const options = {
      request,
      calfEarTagNumber: CALF_EAR_TAG,
      geneticDamEarTagNumber: 'UK200000000007',
      earTagItems: ['UK200000000007', 'UK200000000008']
    }

    // Act
    const result = buildViewModel(options)

    // Assert
    expect(result.values).toEqual({ geneticDamEarTagNumber: 'UK200000000007' })
    expect(result.earTagItems).toEqual(['UK200000000007', 'UK200000000008'])
  })

  test('it lists the error, marking the title', () => {
    // Arrange
    const options = {
      request,
      calfEarTagNumber: CALF_EAR_TAG,
      geneticDamEarTagNumber: '',
      earTagItems: [],
      errors: [{ field: 'geneticDamEarTagNumber', code: 'required' }]
    }

    // Act
    const result = buildViewModel(options)

    // Assert
    expect(result.pageTitle).toBe('Error: Genetic dam details')
    expect(result.errorList).toEqual([
      {
        text: 'Enter the ear tag number of the genetic dam',
        href: '#geneticDamEarTagNumber'
      }
    ])
    expect(result.fieldErrors).toEqual({
      geneticDamEarTagNumber: {
        text: 'Enter the ear tag number of the genetic dam'
      }
    })
  })

  test.each([
    [
      'geneticDamEarTagNumber',
      'required',
      'Enter the ear tag number of the genetic dam'
    ],
    [
      'geneticDamEarTagNumber',
      'tooLong',
      'Genetic dam ear tag number must be 15 characters or fewer'
    ],
    [
      'geneticDamEarTagNumber',
      'notOnHolding',
      'Enter the ear tag number of a dam on this holding'
    ],
    [
      'geneticDamEarTagNumber',
      'under15Months',
      'The genetic dam appears to be under 15-months old'
    ],
    [
      'geneticDamEarTagNumber',
      'over20Years',
      'The genetic dam appears to be over 20 years old'
    ],
    [
      'geneticDamEarTagNumber',
      'calvedIn240Days',
      'The dam appears to have given birth in the past 240 days.'
    ],
    [
      'geneticDamEarTagNumber',
      'twoCalvesIn240Days',
      'The dam appears to have given birth to two or more calves within the last 240 days.'
    ]
  ])('it words %s %s', (field, code, expected) => {
    // Arrange
    const options = {
      request,
      calfEarTagNumber: CALF_EAR_TAG,
      geneticDamEarTagNumber: '',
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
    ['an unknown code', { field: 'geneticDamEarTagNumber', code: 'unknown' }],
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
      geneticDamEarTagNumber: '',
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
