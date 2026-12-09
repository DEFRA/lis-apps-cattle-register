import { statusCodes } from '@defra/lis-infra-ui-services/status-codes'

import { spokeAuth } from '#test-helpers/spoke-auth.js'
import { createServer } from '#server/server.js'
import * as submissionClient from '#server/services/be4fe/submission.js'
import { listCalves } from '../tag-list/controller.js'

vi.mock('#server/services/be4fe/submission.js')
vi.mock('../tag-list/controller.js', async (importOriginal) => ({
  ...(await importOriginal()),
  listCalves: vi.fn()
}))

const SUBMIT_URL = '/holdings/10/081/1234/cattle/register/7ZK-M3Q-A9D/submit'
const CSRF_TOKEN = 'csrf-token'

const mocks = {
  getSubmission: vi.mocked(submissionClient.getSubmission),
  submitRegistration: vi.mocked(submissionClient.submitRegistration),
  listCalves: vi.mocked(listCalves)
}

function createUser() {
  return {
    sub: 'test-user',
    email: 'test.user@example.com',
    firstName: 'Test',
    lastName: 'User',
    statements: [
      {
        role: 'lis-role-cattle-register',
        cphs: '*',
        permissions: [
          'lis-perm-cattle-register-read',
          'lis-perm-cattle-register-write'
        ]
      }
    ],
    serviceId: 'test-service'
  }
}

describe('submitRegistrationSubmitController when the BE4FE fails', () => {
  let server

  beforeAll(async () => {
    server = await createServer()
    await server.initialize()
  })

  afterAll(async () => {
    await server.stop({ timeout: 0 })
  })

  afterEach(() => {
    vi.resetAllMocks()
  })

  test('it shows the generic error page naming Birth registrations, with a 503, when the registration cannot be sent', async () => {
    // Arrange
    mocks.getSubmission.mockResolvedValue({ status: 'Draft' })
    mocks.listCalves.mockResolvedValue([
      { animalId: 'UK123456301550', isReady: true }
    ])
    mocks.submitRegistration.mockRejectedValue(
      Object.assign(new Error('Request failed - 503'), {
        statusCode: statusCodes.serviceUnavailable
      })
    )

    // Act
    const { statusCode, result } = await server.inject({
      method: 'POST',
      url: SUBMIT_URL,
      auth: spokeAuth(createUser()),
      headers: {
        'sec-fetch-site': 'same-origin',
        'x-lis-csrf-token': CSRF_TOKEN
      },
      payload: { _csrf: CSRF_TOKEN }
    })

    // Assert
    expect(statusCode).toBe(statusCodes.serviceUnavailable)
    expect(result).toEqual(
      expect.stringContaining('Birth registrations are currently unavailable.')
    )
    expect(result).toEqual(
      expect.stringContaining(
        'Refresh the page in your browser or try again later.'
      )
    )
    expect(result).not.toEqual(expect.stringContaining('Try again later.'))
    expect(result).not.toEqual(expect.stringContaining('BCMS'))
  })

  test('a malformed submission id is still page not found', async () => {
    // Act
    const { statusCode, result } = await server.inject({
      method: 'GET',
      url: '/holdings/10/081/1234/cattle/register/not-an-id/submit',
      auth: spokeAuth(createUser())
    })

    // Assert
    expect(statusCode).toBe(statusCodes.notFound)
    expect(result).toEqual(expect.stringContaining('Page not found'))
    expect(result).not.toEqual(
      expect.stringContaining('are currently unavailable')
    )
    expect(mocks.getSubmission).not.toHaveBeenCalled()
  })
})
