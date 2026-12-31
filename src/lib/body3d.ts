import * as THREE from 'three'
import { MAP_MUSCLES, MUSCLE_MAPS } from '../data/muscleMap'
import { Library, Skin, type Sex } from '../vendor/exercise-player'
import { DATA_URL } from './animasi'
import { intensity } from './bodyMap'
import type { MuscleSets } from './muscles'
import { SILVER } from './theme'

/** Gerakan yang dipakai untuk posisi berdiri diam. */
const POSE = 'dumbbell-shrug'

/** Model tubuh tampak depan (kiri) dan belakang (kanan) pada satu canvas. */
export async function createBody(sex: Sex) {
  const { rig: rigName, labels: packed } = MUSCLE_MAPS[sex]
  const labels = Uint8Array.from(atob(packed), (c) => c.charCodeAt(0))
  const library = new Library(DATA_URL)
  const [clip, rig, map] = await Promise.all([
    library.clip(POSE, sex),
    library.rig(rigName),
    library.skin(sex).then((url) => new THREE.TextureLoader().loadAsync(url).finally(() => URL.revokeObjectURL(url))),
  ])
  map.colorSpace = THREE.SRGBColorSpace
  map.flipY = false

  const skin = new Skin(clip, rig)
  skin.pose(0)
  const source = rig.array('indices', Uint16Array)
  const count = skin.weld.length
  const position = new Float32Array(count * 3)
  const normal = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    position.set(skin.points.subarray(3 * skin.weld[i], 3 * skin.weld[i] + 3), 3 * i)
    normal.set(skin.normals.subarray(3 * skin.weld[i], 3 * skin.weld[i] + 3), 3 * i)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(position, 3))
  geometry.setAttribute('normal', new THREE.BufferAttribute(normal, 3))
  geometry.setAttribute('uv', new THREE.BufferAttribute(rig.array('uv', Uint16Array), 2, true))
  geometry.setAttribute('paint', new THREE.BufferAttribute(new Float32Array(count), 1))
  geometry.setIndex(new THREE.BufferAttribute(source, 1))
  geometry.computeBoundingBox()

  const tint = { value: new THREE.Color() }
  const material = new THREE.MeshStandardMaterial({ map, color: 0xcad5e1, roughness: 0.6, side: THREE.DoubleSide })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.tint = tint
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float paint;\nvarying float vPaint;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPaint = paint;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vPaint;\nuniform vec3 tint;')
      .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, tint, smoothstep(0.0, 1.0, vPaint));')
  }

  const scene = new THREE.Scene()
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb9c3cf, 1.5))
  for (const [strength, x, y, z] of [[1.8, -2.5, 5, 3.5], [0.8, 2.5, 2, 3]]) {
    const light = new THREE.DirectionalLight(0xffffff, strength)
    light.position.set(x, y, z)
    scene.add(light)
  }

  // Dua salinan: kiri tampak depan, kanan tampak belakang.
  const box = geometry.boundingBox!
  const centre = box.getCenter(new THREE.Vector3())
  const tall = (box.max.y - box.min.y) * 1.04
  const apart = tall * 0.24
  const figures = [-1, 1].map((side) => {
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.set(-centre.x, -centre.y, -centre.z)
    const pivot = new THREE.Group()
    pivot.add(mesh)
    pivot.position.x = side * apart
    pivot.rotation.y = side < 0 ? 0 : Math.PI
    scene.add(pivot)
    return pivot
  })

  const canvas = document.createElement('canvas')
  canvas.className = 'size-full touch-pan-y cursor-grab'
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(2, devicePixelRatio))
  const camera = new THREE.OrthographicCamera(-1, 1, tall / 2, -tall / 2, 0.1, 20)
  camera.position.z = 6
  const draw = () => renderer.render(scene, camera)
  const resize = () => {
    const { clientWidth, clientHeight } = canvas
    if (!clientWidth || !clientHeight) return
    renderer.setSize(clientWidth, clientHeight, false)
    const half = Math.max((tall / 2) * (clientWidth / clientHeight), apart * 2)
    camera.left = -half
    camera.right = half
    camera.top = half * (clientHeight / clientWidth)
    camera.bottom = -camera.top
    camera.updateProjectionMatrix()
    draw()
  }

  const paint = (values: MuscleSets, color: string) => {
    const levels = MAP_MUSCLES.map((muscle) => intensity(values, muscle))
    const weights = geometry.getAttribute('paint').array as Float32Array
    const sum = new Float32Array(skin.points.length / 3)
    const share = new Float32Array(sum.length)
    for (let t = 0; t < labels.length; t++) {
      const level = labels[t] ? levels[labels[t] - 1] : 0
      for (let c = 0; c < 3; c++) {
        const vertex = skin.weld[source[3 * t + c]]
        sum[vertex] += level
        share[vertex]++
      }
    }
    for (let i = 0; i < count; i++) weights[i] = sum[skin.weld[i]] / Math.max(1, share[skin.weld[i]])
    geometry.getAttribute('paint').needsUpdate = true
    // Perak tidak terlihat di atas model yang terang, jadi ototnya diberi warna grafit.
    tint.value.set(color === SILVER ? '#33333a' : color)
    draw()
  }

  const dispose = () => {
    geometry.dispose()
    material.dispose()
    map.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
  }
  return { canvas, renderer, camera, figures, tall, apart, draw, resize, paint, dispose }
}

/**
 * Gambar diam tubuh depan dan belakang (latar tembus pandang) untuk kartu bagikan.
 * Perbandingan tiap gambar 1:2, sama dengan gambar datar.
 */
export async function bodyImages(sex: Sex, sets: MuscleSets, accent: string) {
  const body = await createBody(sex)
  try {
    const width = 500
    const height = width * 2
    body.renderer.setPixelRatio(1)
    body.renderer.setSize(width, height, false)
    const { camera, tall, figures, apart } = body
    camera.left = -tall / 4
    camera.right = tall / 4
    camera.top = tall / 2
    camera.bottom = -tall / 2
    camera.updateProjectionMatrix()
    body.paint(sets, accent)
    const shot = (index: number) => {
      figures.forEach((figure, i) => {
        figure.visible = i === index
        figure.position.x = 0
      })
      body.draw()
      const image = document.createElement('canvas')
      image.width = width
      image.height = height
      // Disalin langsung setelah digambar, selagi isi canvas WebGL masih ada.
      image.getContext('2d')!.drawImage(body.canvas, 0, 0)
      figures.forEach((figure, i) => (figure.position.x = (i ? 1 : -1) * apart))
      return image
    }
    return { depan: shot(0), belakang: shot(1) }
  } finally {
    body.dispose()
  }
}
