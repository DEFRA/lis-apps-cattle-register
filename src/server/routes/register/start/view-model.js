import { format } from 'date-fns'

import { toUkDate } from '#server/common/helpers/calendar-date.js'
import { holdingOverviewPath, registerPath } from '../paths.js'
import { getMessage } from './messages.js'

const PAGE_TITLE = 'Start or continue birth registration'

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
  const errorList = errors.map((error) => ({
    text: getMessage(error),
    href: `#${error.field}`
  }))
  const fieldErrors = Object.fromEntries(
    errors.map((error) => [error.field, { text: getMessage(error) }])
  )
  const dateStarted = format(
    toUkDate(new Date(draft.createdDate)),
    'd MMM yyyy'
  )

  return {
    pageTitle: errors.length ? `Error: ${PAGE_TITLE}` : PAGE_TITLE,
    heading: PAGE_TITLE,
    notice:
      'If you start a new registration, your previous draft will be deleted.',
    startNewLabel: 'Start new registration',
    continueLabel: 'Continue draft registration',
    dateStartedHint: `Date started: ${dateStarted}`,
    backLinkHref: holdingOverviewPath(cph),
    formAction: registerPath(cph),
    values: { startOrContinue },
    errorList,
    fieldErrors
  }
}
