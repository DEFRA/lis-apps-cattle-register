import { statusCodes } from '@defra/lis-infra-ui-services/status-codes'

import * as submissionClient from '#server/services/be4fe/submission.js'
import { newCalfPath, submissionPath } from '../paths.js'
import { CONTINUE_DRAFT, START_NEW, buildViewModel } from './view-model.js'

/** @import { Request, ResponseObject, ResponseToolkit } from '@hapi/hapi' */

const TEMPLATE = 'register/start/index'

/**
 * Replaces any draft the user has on the holding with an empty one.
 * @param {string} cph
 * @param {ResponseToolkit} h - the Hapi response toolkit
 * @returns {Promise<ResponseObject>} a redirect to the details of its first
 *   calf
 */
async function startNew(cph, h) {
  const { submissionId } = await submissionClient.startNewRegistration({ cph })

  return h.redirect(newCalfPath(cph, submissionId))
}

/**
 * @param {{ calfCount: number } | null} draft
 * @returns {boolean} whether there is anything saved to continue
 */
function hasSavedCalf(draft) {
  return draft !== null && draft.calfCount > 0
}

export const startRegistrationController = {
  /**
   * Handles the request and returns the response.
   *
   * @param {Request} request - the Hapi request
   * @param {ResponseToolkit} h - the Hapi response toolkit
   * @returns {Promise<ResponseObject>} the response
   */
  async handler(request, h) {
    const { cph } = request.params
    const draft = await submissionClient.getDraftRegistration({ cph })

    if (!hasSavedCalf(draft)) {
      return startNew(cph, h)
    }

    return h.view(TEMPLATE, buildViewModel({ request, draft }))
  }
}

export const startRegistrationSubmitController = {
  /**
   * Handles the request and returns the response.
   *
   * @param {Request} request - the Hapi request
   * @param {ResponseToolkit} h - the Hapi response toolkit
   * @returns {Promise<ResponseObject>} the response
   */
  async handler(request, h) {
    const { cph } = request.params
    const { startOrContinue } = request.payload

    if (startOrContinue === START_NEW) {
      return startNew(cph, h)
    }

    const draft = await submissionClient.getDraftRegistration({ cph })

    // Sent or replaced, in another tab say, since the page was shown
    if (!hasSavedCalf(draft)) {
      return startNew(cph, h)
    }

    if (startOrContinue === CONTINUE_DRAFT) {
      return h.redirect(submissionPath(cph, draft.submissionId))
    }

    return h
      .view(
        TEMPLATE,
        buildViewModel({
          request,
          draft,
          errors: [{ field: 'startOrContinue', code: 'required' }]
        })
      )
      .code(statusCodes.badRequest)
  }
}
