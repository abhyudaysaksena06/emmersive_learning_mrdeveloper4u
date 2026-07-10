import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const TRACK_COLORS = [0xf0883e, 0xff6b5e, 0x58a6ff, 0xf2cc60, 0x56d4dd, 0x38bdf8, 0xa78bfa, 0xf472b6]

// Floating constellation of glowing "code blocks" — one per learning track.
// Drag to orbit; blocks bob and rotate on their own.
export default function Hero3D() {
  const mountRef = useRef(null)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const scene = new THREE.Scene()
    scene.fog = new THREE.Fog(0x0b0d14, 8, 22)

    const camera = new THREE.PerspectiveCamera(55, mount.clientWidth / mount.clientHeight, 0.1, 100)
    camera.position.set(0, 0.6, 11)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    mount.appendChild(renderer.domElement)

    scene.add(new THREE.AmbientLight(0xffffff, 0.5))
    const key = new THREE.PointLight(0x58a6ff, 60)
    key.position.set(4, 5, 6)
    scene.add(key)
    const rim = new THREE.PointLight(0xa78bfa, 40)
    rim.position.set(-5, -3, 4)
    scene.add(rim)

    const group = new THREE.Group()
    scene.add(group)

    const blocks = []
    TRACK_COLORS.forEach((color, i) => {
      const angle = (i / TRACK_COLORS.length) * Math.PI * 2
      const radius = 3.4
      const geo = new THREE.BoxGeometry(1.1, 0.75, 0.18)
      const mat = new THREE.MeshStandardMaterial({
        color: 0x121623, roughness: 0.35, metalness: 0.5,
        emissive: color, emissiveIntensity: 0.22,
      })
      const mesh = new THREE.Mesh(geo, mat)
      const edge = new THREE.LineSegments(
        new THREE.EdgesGeometry(geo),
        new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.9 }),
      )
      mesh.add(edge)
      mesh.position.set(Math.cos(angle) * radius, Math.sin(angle * 2) * 0.9, Math.sin(angle) * radius)
      mesh.rotation.set(Math.random(), Math.random(), 0)
      group.add(mesh)
      blocks.push({ mesh, angle, radius, speed: 0.25 + (i % 3) * 0.06 })
    })

    // core: a wireframe icosahedron "brain" of the platform
    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.25, 1),
      new THREE.MeshStandardMaterial({ color: 0x1a2032, wireframe: true, emissive: 0x56d4dd, emissiveIntensity: 0.5 }),
    )
    group.add(core)

    // star dust
    const starGeo = new THREE.BufferGeometry()
    const starPos = new Float32Array(600 * 3)
    for (let i = 0; i < starPos.length; i++) starPos[i] = (Math.random() - 0.5) * 30
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3))
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0x8b94ad, size: 0.03, transparent: true, opacity: 0.7 }))
    scene.add(stars)

    // drag to orbit
    let dragging = false, px = 0, py = 0, velX = 0, velY = 0
    const onDown = e => { dragging = true; px = e.clientX; py = e.clientY }
    const onMove = e => {
      if (!dragging) return
      velX = (e.clientX - px) * 0.004
      velY = (e.clientY - py) * 0.002
      px = e.clientX; py = e.clientY
    }
    const onUp = () => { dragging = false }
    mount.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)

    const clock = new THREE.Clock()
    let raf
    const animate = () => {
      raf = requestAnimationFrame(animate)
      const t = clock.getElapsedTime()
      if (!reduced) {
        // scroll parallax: the scene recedes and tips as the page moves on
        const sy = window.scrollY
        camera.position.z = 11 + sy * 0.006
        camera.position.y = 0.6 + sy * 0.0022
        group.rotation.y += 0.0016 + velX
        group.rotation.x += velY
        group.rotation.x = THREE.MathUtils.clamp(group.rotation.x, -0.5, 0.5)
        velX *= 0.94; velY *= 0.94
        core.rotation.x = t * 0.2
        core.rotation.y = t * 0.3
        blocks.forEach((b, i) => {
          b.mesh.position.y = Math.sin(t * b.speed * 2 + i) * 0.9
          b.mesh.rotation.y += 0.004
        })
        stars.rotation.y = t * 0.008
      }
      renderer.render(scene, camera)
    }
    animate()

    const onResize = () => {
      camera.aspect = mount.clientWidth / mount.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(mount.clientWidth, mount.clientHeight)
    }
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      mount.removeEventListener('pointerdown', onDown)
      renderer.dispose()
      mount.removeChild(renderer.domElement)
    }
  }, [])

  return <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" aria-hidden="true" />
}
