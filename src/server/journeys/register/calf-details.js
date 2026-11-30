/*
 * The rules for the calf details step. The cattle-register
 * backend-for-frontend stores whatever it is given, so every field rule
 * lives here and runs before anything is saved.
 */
import {
  breeds,
  isTooLongBreed,
  isTooLongEarTagNumber,
  matchBreedCode,
  plainEarTag
} from '@defra/lis-species-cattle'
import { differenceInCalendarDays, isValid, parse } from 'date-fns'
import Joi from 'joi'

import { DATE_FORMAT, toUkDate } from '#server/common/helpers/calendar-date.js'
import { answer, earTagNumber, REQUIRED, TOO_LONG } from './answer.js'

const OVER_DEADLINE = 'calf.overDeadline'
const BIRTH_REPORTING_DEADLINE_DAYS = 27
const DATE_PARTS = 3
const YEAR_DIGITS = 4

/**
 * @template {{ earTagNumber: string, breed: string }} T
 * @param {T} answers - the calf details as typed
 * @returns {T} the answers as they are held: the ear tag number in capitals
 *   with no spaces, and the breed as its code, however each was typed. An
 *   ear tag number that is too long, and a breed that names none, are left
 *   as typed.
 */
export function asHeld(answers) {
  const { earTagNumber: typedEarTag, breed } = answers

  return {
    ...answers,
    earTagNumber: isTooLongEarTagNumber(typedEarTag)
      ? typedEarTag
      : plainEarTag(typedEarTag),
    breed: matchBreedCode(breed) ?? breed
  }
}

/**
 * A Joi rule for the breed: one too long is refused for its length alone,
 * and any other must be a breed's code.
 * @param {string} value
 * @param {Joi.CustomHelpers} helpers
 * @returns {string | Joi.ErrorReport} the value, for a breed's code
 */
function knownBreed(value, helpers) {
  if (isTooLongBreed(value)) {
    return helpers.message(TOO_LONG)
  }

  return Object.hasOwn(breeds, value) ? value : helpers.message('unknown')
}

/**
 * @typedef {object} CalfDetailsAnswers
 * @property {string} [earTagNumber]
 * @property {string} [dateOfBirth] - D/M/YYYY
 * @property {string} [sex] - male or female
 * @property {string} [breed] - the breed code
 */

/**
 * Anything that is not a day, a month and a four digit year is not a real
 * date. Warns, without failing, about a birth reported after the
 * deadline: provisional, and kept in one place so it can be removed.
 * @param {string} dateOfBirth - not blank
 * @param {object} helpers - Joi's
 * @returns {string | object} the date of birth, or the Joi error
 */
function checkDateOfBirth(dateOfBirth, helpers) {
  const today = toUkDate(new Date())
  const parts = dateOfBirth.split('/')
  const birthDate = parse(dateOfBirth, DATE_FORMAT, today)

  // date-fns reads a shorter year as that year: 26 as the year 26
  if (
    parts.length !== DATE_PARTS ||
    parts.at(-1).length !== YEAR_DIGITS ||
    !isValid(birthDate)
  ) {
    return helpers.message('invalid')
  }

  const age = differenceInCalendarDays(today, birthDate)

  if (age < 0) {
    return helpers.message('future')
  }

  if (age > BIRTH_REPORTING_DEADLINE_DAYS) {
    helpers.warn(OVER_DEADLINE)
  }

  return dateOfBirth
}

/**
 * A Joi rule for the calf's ear tag number: one of those it can be given.
 * @param {string} value
 * @param {Joi.CustomHelpers} helpers
 * @returns {string | Joi.ErrorReport} the value, for an available ear tag
 */
function availableEarTag(value, helpers) {
  return helpers.prefs.context.availableEarTags.includes(value)
    ? value
    : helpers.message('notAvailable')
}

/**
 * A calf's details. Each rule's message is the code of its error, which the
 * page words in its messages.js. Validate it with, as context,
 * `availableEarTags` (the ear tags the calf can be given: the holding's
 * unallocated ones, and the one the calf already has).
 */
export const calfDetailsSchema = Joi.object({
  earTagNumber: earTagNumber(availableEarTag),
  dateOfBirth: answer()
    .custom(checkDateOfBirth)
    .messages({ [OVER_DEADLINE]: 'overDeadline' }),
  sex: answer().valid('male', 'female').messages({ 'any.only': REQUIRED }),
  breed: answer().custom(knownBreed)
}).messages({ 'any.required': REQUIRED })
