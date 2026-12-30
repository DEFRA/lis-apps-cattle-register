import { messageCode } from '@defra/lis-infra-ui-services/copy'
import { formatEarTag } from '@defra/lis-infra-ui-services/nunjucks/filters'

import { copy } from '#server/copy/index.js'
import { backLinkPath, keepReturn } from '../check-return.js'
import { echoed } from '../form-limits.js'
import { calfPagePath } from '../paths.js'

const PAGE_TITLE = copy('LRS-2045') // LRS-2045 Genetic and surrogate dam details

const MESSAGE_CODES = {
  geneticDamEarTagNumber: {
    tooLong: 'LRS-2046' // LRS-2046 Genetic dam ear tag number must be 15 characters or fewer
  },
  surrogateDamEarTagNumber: {
    required: 'LRS-2047', // LRS-2047 Enter the ear tag number of the surrogate dam
    tooLong: 'LRS-2048', // LRS-2048 Surrogate dam ear tag number must be 15 characters or fewer
    notOnHolding: 'LRS-2049', // LRS-2049 Enter the ear tag number of a dam on this holding
    under15Months: 'LRS-2050', // LRS-2050 The dam appears to be under 15-months old
    over20Years: 'LRS-2051', // LRS-2051 The surrogate dam appears to be over 20 years old
    calvedIn240Days: 'LRS-2052', // LRS-2052 The dam appears to have given birth in the past 240 days.
    twoCalvesIn240Days: 'LRS-2053', // LRS-2053 The dam appears to have already given birth to two or more calves within...
    sameAsGeneticDam: 'LRS-2054' // LRS-2054 The genetic dam and surrogate dam ear tag numbers cannot be the same
  }
}

/**
 * @param {object} options
 * @param {object} options.request
 * @param {string} options.calfEarTagNumber - the calf's saved ear tag number
 * @param {{ geneticDamEarTagNumber: string, surrogateDamEarTagNumber: string }} options.values
 * @param {string[]} options.earTagItems - the holding's possible dams
 * @param {{ field: string, code: string }[]} [options.errors]
 * @returns {object} the genetic and surrogate dam view model
 */
export function buildViewModel({
  request,
  calfEarTagNumber,
  values,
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
      calfPagePath(cph, submissionId, animalId, 'surrogate-dam')
    ),
    values: {
      ...values,
      geneticDamEarTagNumber: echoed(values.geneticDamEarTagNumber),
      surrogateDamEarTagNumber: echoed(values.surrogateDamEarTagNumber)
    },
    earTagItems,
    errorList,
    fieldErrors
  }
}
