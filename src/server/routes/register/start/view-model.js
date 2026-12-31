import { errorMessages } from '@defra/lis-infra-ui-services/copy'
import { format } from 'date-fns'

import { copy } from '#server/copy/index.js'
import { toUkDate } from '#server/common/helpers/calendar-date.js'
import { holdingOverviewPath, registerPath } from '../paths.js'

const PAGE_TITLE = copy('cattle.register.title.start')

export const START_NEW = 'new'
export const CONTINUE_DRAFT = 'continue'

/**
 * @param {object} options
 * @param {object} options.request
 * @param {{ createdDate: string }} options.draft - the draft to continue
 * @param {string} [options.startOrContinue] - the option chosen
 * @param {{ field: string, code: string }[]} [options.errors]
 * @returns {object} the start or continue view model
 */
export function buildViewModel({
  request,
  draft,
  startOrContinue = '',
  errors = []
}) {
  const { cph } = request.params
  const { errorList, fieldErrors } = errorMessages(
    copy,
    'cattle.register.error',
    errors
  )
  const dateStarted = format(
    toUkDate(new Date(draft.createdDate)),
    'd MMM yyyy'
  )

  return {
    pageTitle: errors.length
      ? copy('cattle.register.title.errorPrefix', { title: PAGE_TITLE })
      : PAGE_TITLE,
    heading: PAGE_TITLE,
    notice: copy('cattle.register.hint.startOrContinue'),
    startNewLabel: 'Start new registration',
    continueLabel: 'Continue draft registration',
    dateStartedHint: copy('cattle.register.hint.continueDraft', {
      date: dateStarted
    }),
    backLinkHref: holdingOverviewPath(cph),
    formAction: registerPath(cph),
    values: { startOrContinue },
    errorList,
    fieldErrors
  }
}
