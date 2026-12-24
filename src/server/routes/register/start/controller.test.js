import * as submissionClient from '#server/services/be4fe/submission.js'
import {
  startRegistrationController,
  startRegistrationSubmitController
} from './controller.js'

vi.mock('#server/services/be4fe/submission.js')

const CPH = '10/081/1234'
const TEMPLATE = 'register/start/index'
const REGISTER = '/holdings/10/081/1234/cattle/register'
const NEW_CALF = `${REGISTER}/8AL-N4R-B2E/calves/calf-details`
const draft = {
  submissionId: '7ZK-M3Q-A9D',
  createdDate: '2026-11-13T10:00:00Z',
  calfCount: 1
}

const mocks = {
  getDraftRegistration: vi.mocked(submissionClient.getDraftRegistration),
  startNewRegistration: vi.mocked(submissionClient.startNewRegistration)
}

/**
 * @returns {{ h: object, response: object }} a response toolkit whose view
 *   responses record the status code set on them
 */
function toolkit() {
  const response = { code: vi.fn() }
  response.code.mockReturnValue(response)
  const h = {
    view: vi.fn().mockReturnValue(response),
    redirect: vi.fn().mockReturnValue('redirected')
  }
  return { h, response }
}

/**
 * @param {string} startOrContinue - the option chosen
 * @returns {object} a post of the page's form
 */
function post(startOrContinue) {
  return { params: { cph: CPH }, payload: { startOrContinue } }
}

describe('start or continue controllers', () => {
  beforeEach(() => {
    mocks.startNewRegistration.mockResolvedValue({
      submissionId: '8AL-N4R-B2E'
    })
  })

  afterEach(() => {
    vi.resetAllMocks()
  })

  describe('GET', () => {
    const request = { params: { cph: CPH } }

    test('it shows the page for a draft with a calf', async () => {
      // Arrange
      const { h, response } = toolkit()
      mocks.getDraftRegistration.mockResolvedValueOnce(draft)

      // Act
      const result = await startRegistrationController.handler(request, h)

      // Assert
      expect(mocks.getDraftRegistration).toHaveBeenCalledWith({ cph: CPH })
      expect(h.view).toHaveBeenCalledWith(
        TEMPLATE,
        expect.objectContaining({
          pageTitle: 'Start or continue birth registration',
          dateStartedHint: 'Date started: 13 Nov 2026',
          values: { startOrContinue: '' },
          errorList: []
        })
      )
      expect(result).toBe(response)
      expect(mocks.startNewRegistration).not.toHaveBeenCalled()
    })

    test.each([
      [
        'it replaces a draft with no calf and redirects',
        { ...draft, calfCount: 0 }
      ],
      ['it starts a draft when there is none and redirects', null]
    ])("%s to a new calf's details", async (_description, found) => {
      // Arrange
      const { h } = toolkit()
      mocks.getDraftRegistration.mockResolvedValueOnce(found)

      // Act
      const result = await startRegistrationController.handler(request, h)

      // Assert
      expect(mocks.startNewRegistration).toHaveBeenCalledWith({ cph: CPH })
      expect(h.redirect).toHaveBeenCalledWith(NEW_CALF)
      expect(h.view).not.toHaveBeenCalled()
      expect(result).toBe('redirected')
    })

    test('it rethrows a BE4FE failure', async () => {
      // Arrange
      const { h } = toolkit()
      const failure = new Error('503 - Service unavailable')
      mocks.getDraftRegistration.mockRejectedValueOnce(failure)

      // Act
      let error
      try {
        await startRegistrationController.handler(request, h)
      } catch (e) {
        error = e
      }

      // Assert
      expect(error).toBe(failure)
      expect(mocks.startNewRegistration).not.toHaveBeenCalled()
      expect(h.redirect).not.toHaveBeenCalled()
    })
  })

  describe('POST', () => {
    test("it replaces the draft and redirects to a new calf's details for Start new, without reading the draft", async () => {
      // Arrange
      const { h } = toolkit()

      // Act
      const result = await startRegistrationSubmitController.handler(
        post('new'),
        h
      )

      // Assert
      expect(mocks.startNewRegistration).toHaveBeenCalledWith({ cph: CPH })
      expect(mocks.getDraftRegistration).not.toHaveBeenCalled()
      expect(h.redirect).toHaveBeenCalledWith(NEW_CALF)
      expect(result).toBe('redirected')
    })

    test('it redirects to the progress tracker for Continue draft', async () => {
      // Arrange
      const { h } = toolkit()
      mocks.getDraftRegistration.mockResolvedValueOnce(draft)

      // Act
      const result = await startRegistrationSubmitController.handler(
        post('continue'),
        h
      )

      // Assert
      expect(h.redirect).toHaveBeenCalledWith(`${REGISTER}/7ZK-M3Q-A9D`)
      expect(result).toBe('redirected')
      expect(mocks.startNewRegistration).not.toHaveBeenCalled()
    })

    test.each([
      ['it shows the page again with the error and a 400', 'nothing', ''],
      ['it treats an unknown value as nothing chosen', 'maybe', 'maybe']
    ])('%s when %s is chosen', async (_description, _choice, value) => {
      // Arrange
      const { h, response } = toolkit()
      mocks.getDraftRegistration.mockResolvedValueOnce(draft)

      // Act
      const result = await startRegistrationSubmitController.handler(
        post(value),
        h
      )

      // Assert
      expect(h.view).toHaveBeenCalledWith(
        TEMPLATE,
        expect.objectContaining({
          pageTitle: 'Error: Start or continue birth registration',
          values: { startOrContinue: '' },
          errorList: [
            {
              text: 'Select if you want to start a new registration or continue your draft registration',
              href: '#startOrContinue'
            }
          ]
        })
      )
      expect(response.code).toHaveBeenCalledWith(400)
      expect(result).toBe(response)
      expect(mocks.startNewRegistration).not.toHaveBeenCalled()
    })

    test.each([
      ['before Continue draft', 'continue', null],
      ['and nothing is chosen', '', null],
      [
        'to one with no calf before Continue draft',
        'continue',
        { ...draft, calfCount: 0 }
      ]
    ])(
      'it starts a new registration when the draft has gone %s',
      async (_description, value, found) => {
        // Arrange
        const { h } = toolkit()
        mocks.getDraftRegistration.mockResolvedValueOnce(found)

        // Act
        const result = await startRegistrationSubmitController.handler(
          post(value),
          h
        )

        // Assert
        expect(mocks.startNewRegistration).toHaveBeenCalledWith({ cph: CPH })
        expect(h.redirect).toHaveBeenCalledWith(NEW_CALF)
        expect(h.view).not.toHaveBeenCalled()
        expect(result).toBe('redirected')
      }
    )

    test('it rethrows a BE4FE failure', async () => {
      // Arrange
      const { h } = toolkit()
      const failure = new Error('503 - Service unavailable')
      mocks.startNewRegistration.mockReset()
      mocks.startNewRegistration.mockRejectedValueOnce(failure)

      // Act
      let error
      try {
        await startRegistrationSubmitController.handler(post('new'), h)
      } catch (e) {
        error = e
      }

      // Assert
      expect(error).toBe(failure)
      expect(h.redirect).not.toHaveBeenCalled()
    })
  })
})
