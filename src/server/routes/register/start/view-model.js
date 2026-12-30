import { messageCode } from '@defra/lis-infra-ui-services/copy'
import { format } from 'date-fns'

import { copy } from '#server/copy/index.js'
import { toUkDate } from '#server/common/helpers/calendar-date.js'
import { holdingOverviewPath, registerPath } from '../paths.js'

const PAGE_TITLE = copy('LRS-2001') // LRS-2001 Start or continue birth registration

export const START_NEW = 'new'
export const CONTINUE_DRAFT = 'continue'

const MESSAGE_CODES = {
  startOrContinue: {
    required: 'LRS-2007' // LRS-2007 Select if you want to start a new registration or continue your draft...
  }
}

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
  const dateStarted = format(
    toUkDate(new Date(draft.createdDate)),
    'd MMM yyyy'
  )

  return {
    // LRS-2006 Error: {title}
    pageTitle: errors.length
      ? copy('LRS-2006', { title: PAGE_TITLE })
      : PAGE_TITLE,
    heading: PAGE_TITLE,
    // LRS-2002 If you start a new registration, your previous draft will be deleted.
    notice: copy('LRS-2002'),
    // LRS-2003 Start new registration
    startNewLabel: copy('LRS-2003'),
    // LRS-2004 Continue draft registration
    continueLabel: copy('LRS-2004'),
    // LRS-2005 Date started: {date}
    dateStartedHint: copy('LRS-2005', { date: dateStarted }),
    backLinkHref: holdingOverviewPath(cph),
    formAction: registerPath(cph),
    values: { startOrContinue },
    errorList,
    fieldErrors
  }
}
