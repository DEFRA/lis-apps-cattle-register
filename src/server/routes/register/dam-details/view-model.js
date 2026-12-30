import { messageCode } from '@defra/lis-infra-ui-services/copy'
import { formatEarTag } from '@defra/lis-infra-ui-services/nunjucks/filters'

import { copy } from '#server/copy/index.js'
import { backLinkPath, keepReturn } from '../check-return.js'
import { calfPagePath } from '../paths.js'

const PAGE_TITLE = copy('LRS-2032') // LRS-2032 Dam details

const MESSAGE_CODES = {
  damType: {
    required: 'LRS-2033' // LRS-2033 Select if the calf was born via a genetic or surrogate dam
  }
}

/**
 * @param {object} options
 * @param {object} options.request
 * @param {string} options.calfEarTagNumber - the calf's saved ear tag number
 * @param {string} options.damType
 * @param {{ field: string, code: string }[]} [options.errors]
 * @returns {object} the dam details view model
 */
export function buildViewModel({
  request,
  calfEarTagNumber,
  damType,
  errors = []
}) {
  const { cph, submissionId, animalId } = request.params
  const messages = errors.map(({ field, code }) => ({
    field,
    text: copy(messageCode(MESSAGE_CODES, field, code))
  }))
  const errorList = messages.map(({ field, text }) => ({
    text,
    href: `#${field}`
  }))
  const fieldErrors = Object.fromEntries(
    messages.map(({ field, text }) => [field, { text }])
  )

  return {
    // LRS-2006 Error: {title}
    pageTitle: errors.length
      ? copy('LRS-2006', { title: PAGE_TITLE })
      : PAGE_TITLE,
    heading: PAGE_TITLE,
    calfEarTagNumber: formatEarTag(calfEarTagNumber),
    backLinkHref: backLinkPath(
      request,
      calfPagePath(cph, submissionId, animalId, 'calf-details')
    ),
    formAction: keepReturn(
      request,
      calfPagePath(cph, submissionId, animalId, 'dam-details')
    ),
    values: { damType },
    errorList,
    fieldErrors
  }
}
