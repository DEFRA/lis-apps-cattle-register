/** @import { Server } from '@hapi/hapi' */
import path from 'node:path'
import hapi from '@hapi/hapi'
import Scooter from '@hapi/scooter'
import { logger } from '@defra/lis-hubs-infra-core'
import { contentSecurityPolicy } from '@defra/lis-infra-ui-services/content-security-policy'
import { csrfPlugin } from '@defra/lis-infra-ui-services/csrf'
import { createNunjucksConfig } from '@defra/lis-infra-ui-services/nunjucks/plugin'

import { copy } from '#server/copy/index.js'
import { router } from './plugins/router.js'
import { config } from '#config/config.js'
import { pulse } from './plugins/pulse.js'
import {
  catchAll,
  createNotFoundRoute
} from '@defra/lis-infra-ui-services/errors'
import { setupProxy } from '@defra/lis-infra-ui-services/proxy/setup-proxy'
import { requestTracing } from './plugins/request-tracing.js'
import { getCacheEngine } from '@defra/lis-infra-ui-services/session-cache/cache-engine'
import { secureContext } from '@defra/hapi-secure-context'
import { metrics } from '@defra/cdp-metrics'

logger.level = config.get('log.level')
logger.enabled = config.get('log.enabled')
logger.format =
  config.get('log.format') === 'pretty'
    ? 'pretty-print'
    : config.get('log.format')
logger.serviceName = 'lis-apps-cattle-register'
logger.serviceVersion = config.get('serviceVersion')
logger.context.hashSecret = config.get('log.hashSecret')
const requestLogger = logger.hapiPlugin
const moduleId = 'cattle-register'
const nunjucksConfig = createNunjucksConfig({
  config,
  logger,
  moduleId,
  copy
})

function getSupportedRoutes(server) {
  return server
    .table()
    .map(({ method, path: routePath }) => ({
      method: method.toUpperCase(),
      path: routePath
    }))
    .sort(
      (left, right) =>
        left.path.localeCompare(right.path) ||
        left.method.localeCompare(right.method)
    )
}

function dumpSupportedRoutes() {
  const routes = getSupportedRoutes(this)

  logger.info({ routes }, 'Supported routes')

  return routes
}

/**
 * @returns {Promise<Server>}
 */
export async function createServer() {
  setupProxy({
    proxyUrl: config.get('httpProxy'),
    logger
  })
  const server = hapi.server({
    host: config.get('host'),
    port: config.get('port'),
    routes: {
      validate: {
        options: {
          abortEarly: false
        }
      },
      files: {
        relativeTo: path.resolve(config.get('root'), '.public')
      },
      security: {
        hsts: {
          maxAge: 31536000,
          includeSubDomains: true,
          preload: false
        },
        xss: 'enabled',
        noSniff: true,
        xframe: true
      }
    },
    router: {
      stripTrailingSlash: true
    },
    cache: [
      {
        name: config.get('session.cache.name'),
        engine: getCacheEngine({
          engine: config.get('session.cache.engine'),
          config,
          logger
        })
      }
    ],
    state: {
      strictHeader: false
    }
  })
  await server.register([
    requestLogger,
    requestTracing,
    metrics,
    secureContext,
    pulse,
    nunjucksConfig,
    Scooter,
    contentSecurityPolicy,
    // The hub issues the CSRF token and sends it with each proxied request.
    { plugin: csrfPlugin, options: { tokenSource: 'header' } },
    router
  ])

  server.decorate('server', 'dumpSupportedRoutes', dumpSupportedRoutes)
  server.route(createNotFoundRoute())
  server.ext('onPreResponse', catchAll)

  return server
}
