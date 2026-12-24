import { submissions } from '#server/services/be4fe/client.js'

/** @import Boom from '@hapi/boom' */

export { SUBMITTED_STATUS } from '@defra/lis-hubs-infra-core'

/**
 * @param {{ cph: string }} holding
 * @returns {Promise<{ submissionId: string, createdDate: string, calfCount: number } | null>}
 *   the registration the user has not sent, or null when there is none
 */
export async function getDraftRegistration({ cph }) {
  const draft = await submissions.getDraft({ cph })

  if (!draft) {
    return null
  }

  return {
    submissionId: draft.submissionId,
    createdDate: draft.createdDate,
    calfCount: draft.animals.length
  }
}

/**
 * Starts an empty registration, deleting the one the user has not sent.
 * @param {{ cph: string }} holding
 * @returns {Promise<{ submissionId: string }>} the new registration
 */
export async function startNewRegistration({ cph }) {
  const { submissionId } = await submissions.replaceDraft({ cph })

  return { submissionId }
}

/**
 * @param {{ cph: string, submissionId: string }} submission
 * @returns {Promise<{ submissionId: string, status: string, animals: { animalId: string, earTagNumber: string }[] }>}
 *   the submission and its calves, in the order they were last saved; a
 *   calf's ear tag number is its id
 * @throws {Boom.Boom} not found, for a submission the BE4FE does not hold
 *   under the holding
 */
export async function getSubmission({ cph, submissionId }) {
  const submission = await submissions.getSubmission({ cph, submissionId })

  return {
    submissionId: submission.submissionId,
    status: submission.status,
    animals: submission.animals.map(({ animalId }) => ({
      animalId,
      earTagNumber: animalId
    }))
  }
}

/**
 * Sends the registration: the BE4FE passes its calves on to be registered,
 * and keeps it unsent if it cannot.
 * @param {{ cph: string, submissionId: string }} submission
 * @returns {Promise<void>}
 * @throws {Boom.Boom} not found, for a submission the BE4FE does not hold
 *   under the holding
 */
export async function submitRegistration({ cph, submissionId }) {
  await submissions.submit({ cph, submissionId })
}
