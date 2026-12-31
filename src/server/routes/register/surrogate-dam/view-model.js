import { errorMessages } from '@defra/lis-infra-ui-services/copy'
import { formatEarTag } from '@defra/lis-infra-ui-services/nunjucks/filters'

import { copy } from '#server/copy/index.js'
import { backLinkPath, keepReturn } from '../check-return.js'
import { echoed } from '../form-limits.js'
import { calfPagePath } from '../paths.js'

const PAGE_TITLE = copy('cattle.register.title.surrogateDam')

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
  const { errorList, fieldErrors } = errorMessages(
    copy,
    'cattle.register.error',
    errors
  )

  return {
    pageTitle: errors.length
      ? copy('cattle.register.title.errorPrefix', { title: PAGE_TITLE })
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
