import { buildViewModel } from './view-model.js'

const request = { params: { cph: '10/081/1234', submissionId: '7ZK-M3Q-A9D' } }
const SUBMISSION_PATH = '/holdings/10/081/1234/cattle/register/7ZK-M3Q-A9D'
const ready = {
  animalId: 'UK123456301550',
  earTagNumber: 'UK123456301550',
  isReady: true
}
const unfinished = {
  animalId: 'UK123456301551',
  earTagNumber: 'UK123456301551',
  isReady: false
}

describe('buildViewModel()', () => {
  test('it lists the calves, each linking to its check calf details, going back to the last', () => {
    // Arrange
    const options = { request, calves: [ready, unfinished] }

    // Act
    const result = buildViewModel(options)

    // Assert
    expect(result).toEqual({
      pageTitle: 'Register new cattle births',
      heading: 'Register new cattle births',
      backLinkHref: `${SUBMISSION_PATH}/calves/UK123456301551/check-calf-details`,
      formAction: SUBMISSION_PATH,
      calves: [
        {
          id: 'calf-UK123456301550',
          earTagNumber: 'UK 123456 301550',
          href: `${SUBMISSION_PATH}/calves/UK123456301550/check-calf-details`,
          isReady: true
        },
        {
          id: 'calf-UK123456301551',
          earTagNumber: 'UK 123456 301551',
          href: `${SUBMISSION_PATH}/calves/UK123456301551/check-calf-details`,
          isReady: false
        }
      ],
      values: { addAnother: '' },
      errorList: [],
      fieldErrors: {}
    })
  })

  test('it goes back to where the first calf is added when no calves are left', () => {
    // Arrange
    const options = { request, calves: [] }

    // Act
    const result = buildViewModel(options)

    // Assert
    expect(result.calves).toEqual([])
    expect(result.backLinkHref).toBe(`${SUBMISSION_PATH}/calves/calf-details`)
  })

  test('it links a field error to its field, marking the title and keeping the answer', () => {
    // Arrange
    const options = {
      request,
      calves: [ready],
      addAnother: 'yes',
      errors: [{ field: 'addAnother', code: 'tooMany' }]
    }

    // Act
    const result = buildViewModel(options)

    // Assert
    const text =
      'You can add up to 50 animals to one registration. Select no to continue'
    expect(result.pageTitle).toBe('Error: Register new cattle births')
    expect(result.values).toEqual({ addAnother: 'yes' })
    expect(result.errorList).toEqual([{ text, href: '#addAnother' }])
    expect(result.fieldErrors).toEqual({ addAnother: { text } })
  })

  test('it links the incomplete error to the first calf to complete', () => {
    // Arrange
    const options = {
      request,
      calves: [ready, unfinished],
      addAnother: 'no',
      errors: [{ field: 'calves', code: 'incomplete' }]
    }

    // Act
    const result = buildViewModel(options)

    // Assert
    expect(result.errorList).toEqual([
      {
        text: 'Complete all required animal details before continuing',
        href: '#calf-UK123456301551'
      }
    ])
  })

  test.each([
    [
      'addAnother',
      'required',
      'Select yes to add additional animals or no to continue'
    ],
    ['addAnother', 'noCalves', 'Add at least one animal before continuing'],
    [
      'addAnother',
      'tooMany',
      'You can add up to 50 animals to one registration. Select no to continue'
    ],
    [
      'calves',
      'incomplete',
      'Complete all required animal details before continuing'
    ]
  ])('it words %s %s', (field, code, expected) => {
    // Arrange
    const options = { request, calves: [unfinished], errors: [{ field, code }] }

    // Act
    const result = buildViewModel(options)

    // Assert
    expect(result.errorList.map(({ text }) => text)).toEqual([expected])
    expect(result.fieldErrors).toEqual({ [field]: { text: expected } })
  })

  test.each([
    ['an unknown code', { field: 'addAnother', code: 'unknown' }],
    ['an unknown field', { field: 'dam', code: 'required' }],
    ['an inherited property name', { field: 'calves', code: 'toString' }]
  ])('it throws for %s', (_description, unworded) => {
    // Arrange
    const options = { request, calves: [unfinished], errors: [unworded] }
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
