import { formatEarTag } from '@defra/lis-infra-ui-services/nunjucks/filters'
import { format, parse } from 'date-fns'

import { copy } from '#server/copy/index.js'
import { DATE_FORMAT } from '#server/common/helpers/calendar-date.js'
import { CHECK_PAGE, withReturnToCheck } from '../check-return.js'
import { calfPagePath } from '../paths.js'
import { breedListText } from '@defra/lis-species-cattle'

/** @import { DraftAnimal } from '#server/services/be4fe/animal.js' */

const PAGE_TITLE = copy('LRS-2062') // LRS-2062 Check calf details
const NOT_PROVIDED = copy('LRS-2063') // LRS-2063 Not provided
const SHOWN_DATE_FORMAT = 'd MMMM yyyy'
const SEX_TEXT = {
  male: copy('LRS-2028'), // LRS-2028 Male
  female: copy('LRS-2029') // LRS-2029 Female
}
const DAM_TYPE_TEXT = {
  genetic: copy('LRS-2064'), // LRS-2064 Genetic
  surrogate: copy('LRS-2065') // LRS-2065 Surrogate
}

/**
 * @param {string} dateOfBirth - D/M/YYYY, as saved
 * @returns {string} e.g. "1 November 2026"
 */
function formatDateOfBirth(dateOfBirth) {
  return format(parse(dateOfBirth, DATE_FORMAT, new Date()), SHOWN_DATE_FORMAT)
}

/**
 * @param {string} key
 * @param {string} value
 * @param {{ href: string, visuallyHiddenText: string }} change
 * @returns {object} a summary list row with a Change link
 */
function row(key, value, { href, visuallyHiddenText }) {
  return {
    key: { text: key },
    value: { text: value },
    actions: {
      // LRS-2066 Change
      items: [{ href, text: copy('LRS-2066'), visuallyHiddenText }]
    }
  }
}

/**
 * @param {DraftAnimal} animal - the saved calf
 * @param {(page: string) => string} changeHref
 * @returns {object[]} the rows about the dam, for the dam type answered
 */
function damRows(animal, changeHref) {
  if (animal.damType === 'surrogate') {
    const href = changeHref('surrogate-dam')

    return [
      // LRS-2067 Genetic dam ear tag number
      // LRS-2068 genetic dam ear tag number
      row(
        copy('LRS-2067'),
        formatEarTag(animal.geneticDamEarTagNumber) || NOT_PROVIDED,
        { href, visuallyHiddenText: copy('LRS-2068') }
      ),
      // LRS-2056 Surrogate dam ear tag number
      // LRS-2069 surrogate dam ear tag number
      row(copy('LRS-2056'), formatEarTag(animal.surrogateDamEarTagNumber), {
        href,
        visuallyHiddenText: copy('LRS-2069')
      })
    ]
  }

  return [
    // LRS-2067 Genetic dam ear tag number
    // LRS-2068 genetic dam ear tag number
    row(copy('LRS-2067'), formatEarTag(animal.geneticDamEarTagNumber), {
      href: changeHref('genetic-dam'),
      visuallyHiddenText: copy('LRS-2068')
    })
  ]
}

/**
 * @param {DraftAnimal} animal - the saved calf
 * @param {(page: string) => string} changeHref
 * @returns {object[]} every row of the summary list, in the prototype's order
 */
function summaryRows(animal, changeHref) {
  const calfDetailsHref = changeHref('calf-details')
  const sireDetailsHref = changeHref('sire-details')

  return [
    // LRS-2023 Animal ear tag number
    // LRS-2070 ear tag number
    row(copy('LRS-2023'), formatEarTag(animal.earTagNumber), {
      href: calfDetailsHref,
      visuallyHiddenText: copy('LRS-2070')
    }),
    // LRS-2025 Date of birth
    // LRS-2071 date of birth
    row(copy('LRS-2025'), formatDateOfBirth(animal.dateOfBirth), {
      href: calfDetailsHref,
      visuallyHiddenText: copy('LRS-2071')
    }),
    // LRS-2072 Sex
    // LRS-2073 sex
    row(copy('LRS-2072'), SEX_TEXT[animal.sex], {
      href: calfDetailsHref,
      visuallyHiddenText: copy('LRS-2073')
    }),
    // LRS-2030 Breed
    // LRS-2074 breed
    row(copy('LRS-2030'), breedListText(animal.breed), {
      href: calfDetailsHref,
      visuallyHiddenText: copy('LRS-2074')
    }),
    // LRS-2075 Dam type
    // LRS-2076 dam type
    row(copy('LRS-2075'), DAM_TYPE_TEXT[animal.damType], {
      href: changeHref('dam-details'),
      visuallyHiddenText: copy('LRS-2076')
    }),
    ...damRows(animal, changeHref),
    // LRS-2077 Sire ear tag number
    // LRS-2078 sire ear tag number
    row(
      copy('LRS-2077'),
      formatEarTag(animal.sireEarTagNumber) || NOT_PROVIDED,
      { href: sireDetailsHref, visuallyHiddenText: copy('LRS-2078') }
    ),
    // LRS-2079 Sire name
    // LRS-2080 sire name
    row(copy('LRS-2079'), animal.sireName || NOT_PROVIDED, {
      href: sireDetailsHref,
      visuallyHiddenText: copy('LRS-2080')
    })
  ]
}

/**
 * @param {object} options
 * @param {object} options.request
 * @param {DraftAnimal} options.animal - the saved calf, with
 *   every page answered
 * @returns {object} the check calf details view model
 */
export function buildViewModel({ request, animal }) {
  const { cph, submissionId, animalId } = request.params
  const changeHref = (page) =>
    withReturnToCheck(calfPagePath(cph, submissionId, animalId, page))

  return {
    pageTitle: PAGE_TITLE,
    heading: PAGE_TITLE,
    calfEarTagNumber: formatEarTag(animal.earTagNumber),
    backLinkHref: calfPagePath(cph, submissionId, animalId, 'sire-details'),
    formAction: calfPagePath(cph, submissionId, animalId, CHECK_PAGE),
    cancelHref: calfPagePath(cph, submissionId, animalId, 'cancel'),
    rows: summaryRows(animal, changeHref)
  }
}
