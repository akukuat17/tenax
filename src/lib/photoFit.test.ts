import { describe, expect, it } from 'vitest'
import { CENTERED, containZoom, placePhoto } from './photoFit'

describe('photoFit', () => {
  it('menutup bingkai dan berada di tengah', () => {
    expect(placePhoto(200, 100, 100, 100, CENTERED)).toEqual({ left: -50, top: 0, width: 200, height: 100 })
  })
  it('menggeser sampai tepi foto', () => {
    expect(placePhoto(200, 100, 100, 100, { zoom: 1, x: 1, y: 0.5 }).left).toBe(-100)
  })
  it('bisa diperkecil sampai seluruh foto terlihat', () => {
    const zoom = containZoom(200, 100, 100, 100)
    expect(placePhoto(200, 100, 100, 100, { ...CENTERED, zoom })).toEqual({ left: 0, top: 25, width: 100, height: 50 })
  })
})
