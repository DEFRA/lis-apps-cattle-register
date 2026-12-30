import { messageCode } from '@defra/lis-infra-ui-services/copy'
import { formatEarTag } from '@defra/lis-infra-ui-services/nunjucks/filters'

import { copy } from '#server/copy/index.js'
import { backLinkPath, keepReturn } from '../check-return.js'
import { echoed } from '../form-limits.js'
import { calfPagePath } from '../paths.js'

/** @import { SireDetailsAnswers } from '#server/journeys/register/sire-details.js' */

const PAGE_TITLE = copy('LRS-2057') // LRS-2057 Sire details
const FIELDS = ['sireEarTagNumber', 'sireName']

const MESSAGE_CODES = {
  sireEarTagNumber: {
    tooLong: 'LRS-2058' // LRS-2058 Sire ear tag number must be 15 characters or fewer
  },
  sireName: {
    tooLong: 'LRS-2059' // LRS-2059 Sire name must be 200 characters or fewer
  }
}

/**
 * @param {object} answers
 * @returns {Required<SireDetailsAnswers>} each field's answer, blank when
 *   absent
 */
export function formValuesFrom(answers) {
  return /** @type {any} */ (
    Object.fromEntries(FIELDS.map((field) => [field, answers[field] ?? '']))
  )
}

/**
 * @param {object} options
 * @param {object} options.request
 * @param {string} options.calfEarTagNumber - the calf's saved ear tag number
 * @param {Required<SireDetailsAnswers>} options.values
 * @param {string} options.backPage - the dam page the calf came through
 * @param {{ field: string, code: string }[]} [options.errors]
 * @returns {object} the sire details view model
 */
export function buildViewModel({
  request,
  calfEarTagNumber,
  values,
  backPage,
  errors = []
}) {
  const { cph, submissionId, animalId } = request.params
  const messages = errors.map(({ field, code }) => ({
    field,
    text: copy(messageCode(MESSAGE_CODES, field, code))
  }))

  return {
    // LRS-2006 Error: {title}
    pageTitle: errors.length
      ? copy('LRS-2006', { title: PAGE_TITLE })
      : PAGE_TITLE,
    heading: PAGE_TITLE,
    calfEarTagNumber: formatEarTag(calfEarTagNumber),
    backLinkHref: backLinkPath(
      request,
      calfPagePath(cph, submissionId, animalId, backPage)
    ),
    formAction: keepReturn(
      request,
      calfPagePath(cph, submissionId, animalId, 'sire-details')
    ),
    values: {
      sireEarTagNumber: echoed(values.sireEarTagNumber),
      sireName: echoed(values.sireName)
    },
    errorList: messages.map(({ field, text }) => ({
      text,
      href: `#${field}`
    })),
    fieldErrors: Object.fromEntries(
      messages.map(({ field, text }) => [field, { text }])
    )
  }
}
