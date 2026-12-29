// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import indexHtml from '../index.html?raw'

const REFERENCE_TITLE = 'Dual N-Back'
const REFERENCE_DESCRIPTION =
  'A focused Dual N-Back working memory training game with configurable N-levels, stimulus pacing, spoken audio cues, and block performance summaries.'
const REFERENCE_BODY_CLASSES =
  'bg-surface text-on-surface font-body antialiased selection:bg-surface-variant selection:text-on-surface'

function parseDocument(): Document {
  return new DOMParser().parseFromString(indexHtml, 'text/html')
}

describe('index.html page shell', () => {
  it('carries the reference title and description meta', () => {
    const document = parseDocument()
    expect(document.title).toBe(REFERENCE_TITLE)
    const description = document.querySelector('meta[name="description"]')
    expect(description).not.toBeNull()
    expect(description?.getAttribute('content')).toBe(REFERENCE_DESCRIPTION)
  })

  it('carries the Open Graph and Twitter metas', () => {
    const document = parseDocument()
    expect(document.querySelector('meta[property="og:title"]')?.getAttribute('content')).toBe(
      REFERENCE_TITLE,
    )
    expect(document.querySelector('meta[property="og:description"]')?.getAttribute('content')).toBe(
      REFERENCE_DESCRIPTION,
    )
    expect(document.querySelector('meta[property="og:type"]')?.getAttribute('content')).toBe(
      'website',
    )
    expect(document.querySelector('meta[name="twitter:card"]')?.getAttribute('content')).toBe(
      'summary_large_image',
    )
  })

  it('carries the font preconnects and the Google Fonts stylesheet', () => {
    const document = parseDocument()
    expect(
      document.querySelector('link[rel="preconnect"][href="https://fonts.googleapis.com"]'),
    ).not.toBeNull()
    const staticPreconnect = document.querySelector(
      'link[rel="preconnect"][href="https://fonts.gstatic.com"]',
    )
    expect(staticPreconnect).not.toBeNull()
    expect(staticPreconnect?.hasAttribute('crossorigin')).toBe(true)
    const fontsLink = document.querySelector(
      'link[rel="stylesheet"][href*="fonts.googleapis.com/css2"]',
    )
    expect(fontsLink).not.toBeNull()
    const href = fontsLink?.getAttribute('href') ?? ''
    expect(href).toContain('IBM+Plex+Mono:wght@500')
    expect(href).toContain('Inter:wght@400;600')
    expect(href).toContain('Plus+Jakarta+Sans:wght@600;700')
    expect(href).toContain('display=swap')
  })

  it('carries the body classes around #root and keeps the favicon', () => {
    const document = parseDocument()
    expect(document.body.className).toBe(REFERENCE_BODY_CLASSES)
    expect(document.getElementById('root')).not.toBeNull()
    const favicon = document.querySelector('link[rel="icon"]')
    expect(favicon).not.toBeNull()
    expect(favicon?.getAttribute('href')).toBe('/favicon.svg')
  })
})
