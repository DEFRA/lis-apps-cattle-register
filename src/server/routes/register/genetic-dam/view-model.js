import { errorMessages } from '@defra/lis-infra-ui-services/copy'
import { formatEarTag } from '@defra/lis-infra-ui-services/nunjucks/filters'

import { copy } from '#server/copy/index.js'
import { backLinkPath, keepReturn } from '../check-return.js'
import { echoed } from '../form-limits.js'
import { calfPagePath } from '../paths.js'

const PAGE_TITLE = copy('cattle.register.title.geneticDam')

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
      calfPagePath(cph, submissionId, animalId, 'genetic-dam')
    ),
    values: { geneticDamEarTagNumber: echoed(geneticDamEarTagNumber) },
    earTagItems,
    errorList,
    fieldErrors
  }
}
