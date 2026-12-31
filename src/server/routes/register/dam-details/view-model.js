import { errorMessages } from '@defra/lis-infra-ui-services/copy'
import { formatEarTag } from '@defra/lis-infra-ui-services/nunjucks/filters'

import { copy } from '#server/copy/index.js'
import { backLinkPath, keepReturn } from '../check-return.js'
import { calfPagePath } from '../paths.js'

const PAGE_TITLE = copy('cattle.register.title.damDetails')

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
