import { buildViewModel, formValuesFrom } from './view-model.js'

const request = {
  params: {
    cph: '10/081/1234',
    submissionId: '7ZK-M3Q-A9D',
    animalId: 'UK123456301550'
  }
}
const values = {
  earTagNumber: 'UK123456301550',
  dateOfBirth: '1/11/2026',
  sex: 'female',
  breed: 'AA'
}

describe('formValuesFrom()', () => {
  test('it keeps each saved answer', () => {
    // Arrange
    const answers = values

    // Act
    const result = formValuesFrom(answers)

    // Assert
    expect(result).toEqual(values)
  })

  test('it blanks an answer that is not saved, dropping anything else', () => {
    // Arrange
    const answers = { earTagNumber: 'UK123456301550', other: 'x' }

    // Act
    const result = formValuesFrom(answers)

    // Assert
    expect(result).toEqual({
      earTagNumber: 'UK123456301550',
      dateOfBirth: '',
      sex: '',
      breed: ''
    })
  })
})

describe('buildViewModel()', () => {
  test('it posts a calf with no id yet to the new calf page', () => {
    // Arrange
    const { animalId, ...params } = request.params
    const options = { request: { params }, values, earTagItems: [] }

    // Act
    const result = buildViewModel(options)

    // Assert
    expect(result.formAction).toBe(
      '/holdings/10/081/1234/cattle/register/7ZK-M3Q-A9D/calves/calf-details'
    )
  })

  test('it goes back to the list of calves from any calf but the first', () => {
    // Arrange
    const options = {
      request: { params: { ...request.params, animalId: 'UK123456301551' } },
      values,
      earTagItems: []
    }

    // Act
    const result = buildViewModel(options)

    // Assert
    expect(result.backLinkHref).toBe(
      '/holdings/10/081/1234/cattle/register/7ZK-M3Q-A9D'
    )
  })

  test('it builds the page with the values and no errors', () => {
    // Arrange
    const options = { request, values, earTagItems: [], isFirstCalf: true }

    // Act
    const result = buildViewModel(options)

    // Assert
    expect(result).toMatchObject({
      pageTitle: 'Calf details',
      heading: 'Calf details',
      backLinkHref: '/holdings/10/081/1234',
      formAction:
        '/holdings/10/081/1234/cattle/register/7ZK-M3Q-A9D/calves/UK123456301550/calf-details',
      values: { ...values, breed: 'Aberdeen Angus (AA)' },
      earTagItems: [],
      errorList: [],
      fieldErrors: {},
      acknowledgedLateDateOfBirth: ''
    })
    expect(result.breedItems.length).toBeGreaterThan(1)
    expect(result.breedItems).toContain('Aberdeen Angus (AA)')
    expect(result.maxDateOfBirth).toMatch(/^\d{1,2}\/\d{1,2}\/\d{4}$/)
  })

  test('it lists each error by field, marking the title', () => {
    // Arrange
    const options = {
      request,
      values,
      earTagItems: [],
      errors: [
        { field: 'earTagNumber', code: 'required' },
        { field: 'sex', code: 'required' }
      ]
    }

    // Act
    const result = buildViewModel(options)

    // Assert
    expect(result.pageTitle).toBe('Error: Calf details')
    expect(result.errorList).toEqual([
      {
        text: 'Enter the last 6 digits of the animal ear tag number you are registering',
        href: '#earTagNumber'
      },
      { text: 'Select if the animal is male or female', href: '#sex' }
    ])
    expect(result.fieldErrors).toEqual({
      earTagNumber: {
        text: 'Enter the last 6 digits of the animal ear tag number you are registering'
      },
      sex: { text: 'Select if the animal is male or female' }
    })
  })

  test('it shows a warning as an error, on its field and in the summary, and carries the acknowledged date', () => {
    // Arrange
    const options = {
      request,
      values,
      earTagItems: [],
      warnings: [{ field: 'dateOfBirth', code: 'overDeadline' }],
      acknowledgedLateDateOfBirth: '1/11/2026'
    }

    // Act
    const result = buildViewModel(options)

    // Assert
    expect(result.fieldErrors).toEqual({
      dateOfBirth: {
        text: 'Date of birth is over the 27-day deadline to report a calf birth. Check the date, or select Continue to register the birth anyway.'
      }
    })
    expect(result.errorList).toEqual([
      {
        text: 'Date of birth is over the 27-day deadline to report a calf birth. Check the date, or select Continue to register the birth anyway.',
        href: '#dateOfBirth'
      }
    ])
    expect(result.pageTitle).toBe('Error: Calf details')
    expect(result.acknowledgedLateDateOfBirth).toBe('1/11/2026')
  })

  test('it shows a breed that is not a code as it was typed', () => {
    // Arrange
    const options = {
      request,
      values: { ...values, breed: 'Not a breed' },
      earTagItems: []
    }

    // Act
    const result = buildViewModel(options)

    // Assert
    expect(result.values.breed).toBe('Not a breed')
  })

  test('it does not show again an ear tag number or breed far too long', () => {
    // Arrange
    const options = {
      request,
      values: {
        ...values,
        earTagNumber: '9'.repeat(257),
        breed: 'b'.repeat(257)
      },
      earTagItems: []
    }

    // Act
    const result = buildViewModel(options)

    // Assert
    expect(result.values).toMatchObject({ earTagNumber: '', breed: '' })
  })

  test('it offers the ear tags', () => {
    // Arrange
    const options = {
      request,
      values,
      earTagItems: ['UK324537100001', 'UK324537100002']
    }

    // Act
    const result = buildViewModel(options)

    // Assert
    expect(result.earTagItems).toEqual(['UK324537100001', 'UK324537100002'])
  })

  test.each([
    [
      'earTagNumber',
      'required',
      'Enter the last 6 digits of the animal ear tag number you are registering'
    ],
    [
      'earTagNumber',
      'tooLong',
      'Animal ear tag number must be 15 characters or fewer'
    ],
    [
      'earTagNumber',
      'notAvailable',
      'Enter an ear tag number that is available on this holding'
    ],
    ['dateOfBirth', 'required', 'Enter the date the animal was born'],
    [
      'dateOfBirth',
      'invalid',
      'Date of birth must be a real date, for example 01/05/2026'
    ],
    ['dateOfBirth', 'future', 'Date of birth must be today or in the past'],
    [
      'dateOfBirth',
      'overDeadline',
      'Date of birth is over the 27-day deadline to report a calf birth. Check the date, or select Continue to register the birth anyway.'
    ],
    ['sex', 'required', 'Select if the animal is male or female'],
    ['breed', 'required', 'Enter the animal breed or breed code'],
    ['breed', 'tooLong', 'Breed must be 50 characters or fewer'],
    [
      'breed',
      'unknown',
      'Enter the animal breed or breed code into the text box and select the correct one from the suggested options'
    ]
  ])('it words %s %s', (field, code, expected) => {
    // Arrange
    const options = {
      request,
      values,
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
    ['an unknown code', { field: 'sex', code: 'future' }],
    ['an unknown field', { field: 'dam', code: 'required' }],
    ['an inherited property name', { field: 'breed', code: 'toString' }]
  ])('it throws for %s', (_description, unworded) => {
    // Arrange
    const options = { request, values, earTagItems: [], errors: [unworded] }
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
