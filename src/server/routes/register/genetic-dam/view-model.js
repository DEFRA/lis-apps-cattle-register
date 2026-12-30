import { messageCode } from '@defra/lis-infra-ui-services/copy'
import { formatEarTag } from '@defra/lis-infra-ui-services/nunjucks/filters'

import { copy } from '#server/copy/index.js'
import { backLinkPath, keepReturn } from '../check-return.js'
import { echoed } from '../form-limits.js'
import { calfPagePath } from '../paths.js'

const PAGE_TITLE = copy('LRS-2037') // LRS-2037 Genetic dam details

const MESSAGE_CODES = {
  geneticDamEarTagNumber: {
    required: 'LRS-2038', // LRS-2038 Enter the ear tag number of the genetic dam
    tooLong: 'LRS-2039', // LRS-2039 Genetic dam ear tag number must be 15 characters or fewer
    notOnHolding: 'LRS-2040', // LRS-2040 Enter the ear tag number of a dam on this holding
    under15Months: 'LRS-2041', // LRS-2041 The genetic dam appears to be under 15-months old
    over20Years: 'LRS-2042', // LRS-2042 The genetic dam appears to be over 20 years old
    calvedIn240Days: 'LRS-2043', // LRS-2043 The dam appears to have given birth in the past 240 days.
    twoCalvesIn240Days: 'LRS-2044' // LRS-2044 The dam appears to have given birth to two or more calves within the...
  }
}

/**
 * @param {object} options
 * @param {object} options.request
 * @param {string} options.calfEarTagNumber - the calf's saved ear tag number
 * @param {string} options.geneticDamEarTagNumber - the genetic dam's
 * @param {string[]} options.earTagItems - the holding's possible dams
 * @param {{ field: string, code: string }[]} [options.errors]
 * @returns {object} the genetic dam view model
 */
export function buildViewModel({
  request,
  calfEarTagNumber,
  geneticDamEarTagNumber,
  earTagItems,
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
      calfPagePath(cph, submissionId, animalId, 'dam-details')
    ),
    formAction: keepReturn(
      request,
      calfPagePath(cph, submissionId, animalId, 'genetic-dam')
    ),
    values: { geneticDamEarTagNumber: echoed(geneticDamEarTagNumber) },
    earTagItems,
    errorList,
    fieldErrors
  }
}
