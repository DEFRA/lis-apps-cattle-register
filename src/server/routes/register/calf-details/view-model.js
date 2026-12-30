import { messageCode } from '@defra/lis-infra-ui-services/copy'
import { breedListText, breedOptions } from '@defra/lis-species-cattle'

import { format } from 'date-fns'

import { copy } from '#server/copy/index.js'
import { DATE_FORMAT, toUkDate } from '#server/common/helpers/calendar-date.js'
import { backLinkPath, keepReturn } from '../check-return.js'
import { echoed } from '../form-limits.js'
import {
  calfPagePath,
  holdingOverviewPath,
  submissionPath,
  newCalfPath
} from '../paths.js'

/** @import { CalfDetailsAnswers } from '#server/journeys/register/calf-details.js' */

const PAGE_TITLE = copy('LRS-2011') // LRS-2011 Calf details
const FIELDS = ['earTagNumber', 'dateOfBirth', 'sex', 'breed']

const MESSAGE_CODES = {
  earTagNumber: {
    required: 'LRS-2012', // LRS-2012 Enter the last 6 digits of the animal ear tag number you are registering
    tooLong: 'LRS-2013', // LRS-2013 Animal ear tag number must be 15 characters or fewer
    notAvailable: 'LRS-2014' // LRS-2014 Enter an ear tag number that is available on this holding
  },
  dateOfBirth: {
    required: 'LRS-2015', // LRS-2015 Enter the date the animal was born
    invalid: 'LRS-2016', // LRS-2016 Date of birth must be a real date, for example 01/05/2026
    future: 'LRS-2017', // LRS-2017 Date of birth must be today or in the past
    overDeadline: 'LRS-2018' // LRS-2018 Date of birth is over the 27-day deadline to report a calf birth. Check...
  },
  sex: {
    required: 'LRS-2019' // LRS-2019 Select if the animal is male or female
  },
  breed: {
    required: 'LRS-2020', // LRS-2020 Enter the animal breed or breed code
    tooLong: 'LRS-2021', // LRS-2021 Breed must be 50 characters or fewer
    unknown: 'LRS-2022' // LRS-2022 Enter the animal breed or breed code into the text box and select the...
  }
}

/**
 * @param {object} answers
 * @returns {Required<CalfDetailsAnswers>} each field's answer, blank when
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
 * @param {Required<CalfDetailsAnswers>} options.values
 * @param {string[]} options.earTagItems - the holding's unallocated ear tags
 * @param {{ field: string, code: string }[]} [options.errors]
 * @param {{ field: string, code: string }[]} [options.warnings]
 * @param {string} [options.acknowledgedLateDateOfBirth]
 * @param {boolean} [options.isFirstCalf] - whether the page is where the
 *   registration starts: a new calf, in a registration with none
 * @returns {object} the calf details view model
 */
export function buildViewModel({
  request,
  values,
  earTagItems,
  errors = [],
  warnings = [],
  acknowledgedLateDateOfBirth = '',
  isFirstCalf = false
}) {
  const { cph, submissionId, animalId } = request.params
  // A warning is shown as an error is, so that it is not missed; its page
  // can be continued from as it is.
  const problems = [...errors, ...warnings]
  const messages = problems.map(({ field, code }) => ({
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
    pageTitle: problems.length
      ? copy('LRS-2006', { title: PAGE_TITLE })
      : PAGE_TITLE,
    heading: PAGE_TITLE,
    // The first calf is where the registration starts; any other is
    // reached from the list of calves.
    backLinkHref: backLinkPath(
      request,
      isFirstCalf ? holdingOverviewPath(cph) : submissionPath(cph, submissionId)
    ),
    formAction: animalId
      ? keepReturn(
          request,
          calfPagePath(cph, submissionId, animalId, 'calf-details')
        )
      : newCalfPath(cph, submissionId),
    values: {
      ...values,
      earTagNumber: echoed(values.earTagNumber),
      breed: breedListText(echoed(values.breed))
    },
    earTagItems,
    // The breed list as text, so that a breed typed some other way reaches
    // the server as typed
    breedItems: breedOptions.map(({ text }) => text),
    maxDateOfBirth: format(toUkDate(new Date()), DATE_FORMAT),
    errorList,
    fieldErrors,
    acknowledgedLateDateOfBirth
  }
}
