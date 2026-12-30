import path from 'node:path'

import { checkCopyCodes } from '@defra/lis-infra-ui-services/copy/check'

import { en } from './en.js'

describe('copy codes', () => {
  test('every code used is in a language file, and every entry is used and quoted', () => {
    // Act
    const problems = checkCopyCodes({
      sourceDir: path.resolve(import.meta.dirname, '../..'),
      languageFilePath: path.resolve(import.meta.dirname, 'en.js'),
      entries: en,
      block: { from: 'LRS-2000', to: 'LRS-2499' }
    })

    // Assert
    expect(problems).toEqual([])
  })
})
