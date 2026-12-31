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
  const title = copy('cattle.register.title.confirmation', { count: calfCount })

  return {
    pageTitle: title,
    heading: title,
    homeHref: getMountPath('cattle-home', 'holding', { cph })
  }
}
