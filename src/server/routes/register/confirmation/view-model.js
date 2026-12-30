import { getMountPath } from '@defra/lis-hubs-infra-registry'

import { copy } from '#server/copy/index.js'

export const CONFIRMATION_PAGE = 'confirmation'

/**
 * @param {object} options
 * @param {object} options.request
 * @param {number} options.calfCount - how many calves the registration sent
 * @returns {object} the registration sent view model
 */
export function buildViewModel({ request, calfCount }) {
  const { cph } = request.params
  // LRS-2102 {count, plural, one {{count} calf birth registered} other {{count}...
  const title = copy('LRS-2102', { count: calfCount })

  return {
    pageTitle: title,
    heading: title,
    homeHref: getMountPath('cattle-home', 'holding', { cph })
  }
}
