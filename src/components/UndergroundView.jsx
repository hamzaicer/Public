import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { mineralMeta } from '../data/mine.js'
import { formatCoord } from '../lib/geometry.js'

/**
 * Koordinata bağlı 3D yeraltı galerisi (Three.js).
 * Lahit mezar, yürüyüş izi, yoğunluk / kapı.
 */
export default function UndergroundView({
  probe,
  depth = 0,
  levelLabel,
  walkMode = false,
  trail = [],
  syncGen = 0,
  active = true,
}) {
  const mountRef = useRef(null)
  const walkRef = useRef({ fwd: 0, strafe: 0 })
  const trailKey = useMemo(
    () =>
      trail
        .slice(-40)
        .map((p) => `${p.x},${p.y}`)
        .join('|'),
    [trail],
  )

  const kind = useMemo(() => {
    if (!probe) return 'empty'
    if (probe.inRock || !probe.room) return 'rock'
    return probe.room.kind || 'gallery'
  }, [probe])

  const sector = probe?.roomPosition?.sector || 'orta'
  const nearbyTypes = useMemo(
    () => new Set((probe?.nearby || []).map((d) => d.type)),
    [probe],
  )
  const densitySide = probe?.density?.side || null
  const densityType = probe?.density?.type || null
  const hasTomb = (probe?.nearbyTombs?.length || 0) > 0
  const hasPortal = (probe?.nearbyPortals?.length || 0) > 0

  useEffect(() => {
    const mount = mountRef.current
    if (!mount || !probe) return undefined

    const width = mount.clientWidth || 640
    const height = Math.max(mount.clientHeight || 320, 280)

    const scene = new THREE.Scene()
    const absDepth = Math.min(Math.abs(Number(depth) || 0) / 50, 1)
    scene.background = new THREE.Color().setHSL(0.08, 0.15, 0.04 - absDepth * 0.015)
    scene.fog = new THREE.Fog(scene.background.getHex(), 6, 22 - absDepth * 4)

    const camera = new THREE.PerspectiveCamera(70, width / height, 0.1, 120)
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(width, height, false)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.domElement.style.cursor = 'grab'
    renderer.domElement.addEventListener('pointerdown', () => {
      renderer.domElement.style.cursor = 'grabbing'
    })
    renderer.domElement.addEventListener('pointerup', () => {
      renderer.domElement.style.cursor = 'grab'
    })
    mount.appendChild(renderer.domElement)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.07
    controls.enablePan = false

    const hemi = new THREE.HemisphereLight(0x6a5a48, 0x1a120c, 0.55)
    scene.add(hemi)
    const ambient = new THREE.AmbientLight(0x4a4034, 0.45)
    scene.add(ambient)

    const lamp = new THREE.PointLight(0xffc45a, 3.2 - absDepth * 1.1, 32, 1.6)
    scene.add(lamp)
    const fill = new THREE.PointLight(0x9ab0c0, 0.55, 18)
    scene.add(fill)

    const rockMat = new THREE.MeshStandardMaterial({
      color: 0x3a3228,
      roughness: 0.9,
      metalness: 0.05,
      flatShading: true,
    })
    const darkRock = new THREE.MeshStandardMaterial({
      color: 0x241e18,
      roughness: 0.95,
      metalness: 0.05,
      flatShading: true,
    })

    const root = new THREE.Group()
    scene.add(root)

    const pulseLights = []

    function box(w, h, d, x, y, z, mat = rockMat) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)
      mesh.position.set(x, y, z)
      root.add(mesh)
      return mesh
    }

    function sideOffset(side) {
      if (!side) return { x: 0, z: -2 }
      if (side.includes('doğu')) return { x: 2.2, z: -1.5 }
      if (side.includes('batı')) return { x: -2.2, z: -1.5 }
      if (side.includes('kuzey')) return { x: 0, z: -3.2 }
      if (side.includes('güney')) return { x: 0, z: 1.5 }
      return { x: 0, z: -2 }
    }

    /** Yoğunluk: o taraftaki duvar daha koyu / parlak damarlı. */
    function addDensityWall(side, type, intensity = 0.7) {
      const pos = sideOffset(side)
      const colorHex = mineralMeta[type]?.color || '#6b5344'
      const color = new THREE.Color(colorHex)
      const thick = type === 'soil' ? 0.55 : 0.35
      const mat = new THREE.MeshStandardMaterial({
        color: type === 'soil' ? 0x5a4638 : color.clone().multiplyScalar(0.45),
        emissive: type === 'soil' ? 0x000000 : color,
        emissiveIntensity: type === 'soil' ? 0 : 0.35 + intensity * 0.55,
        roughness: type === 'soil' ? 0.98 : 0.4,
        metalness: type === 'soil' ? 0.02 : 0.45,
        flatShading: true,
      })
      const wall = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.6, thick), mat)
      wall.position.set(pos.x, 1.5, pos.z)
      if (side?.includes('kuzey') || side?.includes('güney')) {
        wall.scale.set(2.2, 1, 1)
      }
      root.add(wall)

      if (type !== 'soil') {
        const glow = new THREE.PointLight(color.getHex(), 0.8 + intensity, 6)
        glow.position.set(pos.x * 0.7, 1.6, pos.z)
        root.add(glow)
        pulseLights.push({ light: glow, base: glow.intensity })
      }
    }

    /** Kapı çerçevesi — giriş / çıkış. */
    function addDoor(role = 'enter', x = 0, z = 2.6) {
      const frame = new THREE.MeshStandardMaterial({
        color: 0x6a5a3e,
        roughness: 0.7,
        metalness: 0.1,
        flatShading: true,
      })
      box(0.25, 2.4, 0.25, x - 1.0, 1.2, z, frame)
      box(0.25, 2.4, 0.25, x + 1.0, 1.2, z, frame)
      box(2.25, 0.25, 0.25, x, 2.4, z, frame)
      const lintel = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, 0.35, 0.12),
        new THREE.MeshStandardMaterial({
          color: role === 'exit' ? 0x7a3a2a : 0xc4a86a,
          emissive: role === 'exit' ? 0x401810 : 0x8a6a30,
          emissiveIntensity: 0.45,
          roughness: 0.5,
        }),
      )
      lintel.position.set(x, 2.55, z)
      root.add(lintel)
      const doorLight = new THREE.PointLight(
        role === 'exit' ? 0xff6644 : 0xffd27a,
        1.2,
        5,
      )
      doorLight.position.set(x, 2.0, z - 0.3)
      root.add(doorLight)
      pulseLights.push({ light: doorLight, base: 1.2 })
    }

    /** Arkeolojik lahit — uzun sanduka + üçgen kapak + kabartma. */
    function addTomb(x = 1.8, z = -2.2) {
      const stone = new THREE.MeshStandardMaterial({
        color: 0x6e747c,
        roughness: 0.94,
        metalness: 0.06,
        flatShading: true,
      })
      const lidMat = new THREE.MeshStandardMaterial({
        color: 0x8a919a,
        roughness: 0.85,
        metalness: 0.12,
        flatShading: true,
        emissive: 0x1a2430,
        emissiveIntensity: 0.25,
      })
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.18, 1.1), stone)
      plinth.position.set(x, 0.1, z)
      root.add(plinth)
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.55, 0.95), stone)
      body.position.set(x, 0.45, z)
      root.add(body)
      const lidL = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.12, 0.55), lidMat)
      lidL.position.set(x, 0.82, z - 0.18)
      lidL.rotation.x = 0.45
      root.add(lidL)
      const lidR = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.12, 0.55), lidMat)
      lidR.position.set(x, 0.82, z + 0.18)
      lidR.rotation.x = -0.45
      root.add(lidR)
      const ridge = new THREE.Mesh(
        new THREE.BoxGeometry(2.28, 0.08, 0.1),
        lidMat,
      )
      ridge.position.set(x, 0.98, z)
      root.add(ridge)
      const relief = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 0.28, 0.06),
        new THREE.MeshStandardMaterial({
          color: 0x9aa3ae,
          emissive: 0x334455,
          emissiveIntensity: 0.4,
          roughness: 0.55,
        }),
      )
      relief.position.set(x, 0.48, z + 0.48)
      root.add(relief)
      const cold = new THREE.PointLight(0x7aa8c8, 1.8, 6)
      cold.position.set(x, 1.2, z)
      root.add(cold)
      pulseLights.push({ light: cold, base: 1.8, phase: 1.55 })
    }

    /** Yürüyüş izi — maden grid → sahne (istasyon orijin). */
    function addWalkTrail(points) {
      if (!points || points.length < 2 || !probe) return
      const originX = probe.x
      const originY = probe.y
      const scale = 0.12
      const vecs = []
      for (const p of points) {
        const vx = (p.x - originX) * scale
        const vz = -(p.y - originY) * scale
        if (!Number.isFinite(vx) || !Number.isFinite(vz)) continue
        vecs.push(new THREE.Vector3(vx, 0.08, vz))
      }
      if (vecs.length < 2) return
      // Çok yakın ardışık noktaları seyrelt
      const cleaned = [vecs[0]]
      for (let i = 1; i < vecs.length; i += 1) {
        if (cleaned[cleaned.length - 1].distanceTo(vecs[i]) > 0.05) {
          cleaned.push(vecs[i])
        }
      }
      if (cleaned.length < 2) return
      const curve = new THREE.CatmullRomCurve3(cleaned)
      const mat = new THREE.MeshStandardMaterial({
        color: 0xffc94a,
        emissive: 0xf0b429,
        emissiveIntensity: 1.2,
        roughness: 0.25,
        metalness: 0.15,
      })
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(
          curve,
          Math.min(128, cleaned.length * 10),
          0.11,
          8,
          false,
        ),
        mat,
      )
      root.add(tube)
      for (let i = 0; i < cleaned.length; i += Math.max(1, Math.floor(cleaned.length / 8))) {
        const bead = new THREE.Mesh(
          new THREE.SphereGeometry(0.16, 10, 10),
          mat,
        )
        bead.position.copy(cleaned[i])
        bead.position.y = 0.16
        root.add(bead)
      }
      const glow = new THREE.PointLight(0xf0b429, 1.4, 8)
      glow.position.copy(cleaned[cleaned.length - 1])
      glow.position.y = 0.5
      root.add(glow)
    }

    if (kind === 'gallery') {
      const tunnelLen = walkMode || trail.length > 2 ? 28 : 18
      const shellMat = rockMat.clone()
      shellMat.side = THREE.BackSide
      const shell = new THREE.Mesh(
        new THREE.BoxGeometry(5.4, 3.1, tunnelLen),
        shellMat,
      )
      shell.position.set(0, 1.55, 2 - tunnelLen / 2)
      root.add(shell)
      const ribs = Math.ceil(tunnelLen / 3)
      for (let i = 0; i < ribs; i += 1) {
        const z = 1.2 - i * 3.0
        box(5.2, 0.14, 0.18, 0, 2.95, z, darkRock)
        box(0.18, 2.9, 0.18, -2.5, 1.5, z, darkRock)
        box(0.18, 2.9, 0.18, 2.5, 1.5, z, darkRock)
      }
      // Zemin şerit — yürüyüş yönü
      box(1.2, 0.04, tunnelLen - 2, 0, 0.04, 2 - tunnelLen / 2, darkRock)
      camera.position.set(0, 1.5, 2.4)
      controls.target.set(0, 1.45, -4)
      controls.minDistance = 0.4
      controls.maxDistance = walkMode ? 8 : 4
      controls.minAzimuthAngle = walkMode ? -1.2 : -0.55
      controls.maxAzimuthAngle = walkMode ? 1.2 : 0.55
      controls.maxPolarAngle = Math.PI * 0.58
      controls.minPolarAngle = Math.PI * 0.38
      controls.update()
      lamp.position.set(0, 2.2, 0.5)
      fill.position.set(-1.2, 1.3, -1)
      if (hasPortal) addDoor(probe.nearbyPortals[0]?.role || 'both', 0, 2.5)
    } else if (kind === 'chamber') {
      box(10, 0.35, 10, 0, 0, 0)
      box(10, 0.35, 10, 0, 3.8, 0, darkRock)
      box(0.4, 3.8, 10, -5, 1.9, 0)
      box(0.4, 3.8, 10, 5, 1.9, 0)
      box(10, 3.8, 0.4, 0, 1.9, -5)
      box(10, 3.8, 0.4, 0, 1.9, 5, darkRock)
      camera.position.set(0, 1.7, 2.8)
      controls.target.set(0, 1.6, -1.2)
      controls.minDistance = 0.6
      controls.maxDistance = 4.2
      controls.minAzimuthAngle = -0.9
      controls.maxAzimuthAngle = 0.9
      controls.maxPolarAngle = Math.PI * 0.6
      controls.minPolarAngle = Math.PI * 0.32
      controls.update()
      lamp.position.set(0, 3.1, 0)
      lamp.intensity = 4.2 - absDepth * 1.2
      fill.position.set(2, 1.5, 2)
      if (hasPortal) addDoor(probe.nearbyPortals[0]?.role || 'enter', 0, 4.4)
    } else if (kind === 'shaft') {
      const well = new THREE.Mesh(
        new THREE.CylinderGeometry(1.5, 1.7, 14, 22, 1, true),
        new THREE.MeshStandardMaterial({
          color: 0x333c42,
          roughness: 0.85,
          metalness: 0.15,
          side: THREE.BackSide,
          flatShading: true,
        }),
      )
      well.position.set(0, -3.5, 0)
      root.add(well)
      box(4.5, 0.3, 4.5, 0, 0, 0, darkRock)
      const hole = new THREE.Mesh(
        new THREE.CircleGeometry(1.4, 28),
        new THREE.MeshBasicMaterial({ color: 0x020304 }),
      )
      hole.rotation.x = -Math.PI / 2
      hole.position.y = 0.16
      root.add(hole)
      camera.position.set(0, 2.6, 3.4)
      controls.target.set(0, -1.5, 0)
      controls.minDistance = 1.5
      controls.maxDistance = 7
      controls.update()
      lamp.position.set(0, 1.2, 0)
      lamp.intensity = 2.8
      if (hasPortal) addDoor('enter', 0, 2.2)
    } else {
      box(9, 5.5, 1, 0, 2.4, -2.2)
      for (let i = 0; i < 10; i += 1) {
        const slab = box(
          1.1 + (i % 3) * 0.3,
          0.7 + (i % 2) * 0.4,
          0.45,
          -3.6 + i * 0.85,
          0.7 + (i % 4) * 0.9,
          -1.6,
          darkRock,
        )
        slab.rotation.z = ((i % 5) - 2) * 0.08
      }
      camera.position.set(0, 1.7, 4.2)
      controls.target.set(0, 1.6, -1.5)
      controls.minDistance = 2
      controls.maxDistance = 7
      controls.update()
      lamp.position.set(0, 2.4, 1)
      lamp.intensity = 2.4
      fill.position.set(-2, 1.5, 2)
    }

    const tombClose =
      hasTomb && (probe.nearbyTombs?.[0]?.distance ?? 99) < 22
    const densityStrong = (probe.density?.value || 0) >= 0.2
    // Lahit yakınken altın duvarı üstüne binmesin
    if (!tombClose && densitySide && densityType && densityStrong) {
      addDensityWall(densitySide, densityType, probe.density.value)
    } else if (!tombClose && !hasTomb && sector && nearbyTypes.size) {
      const t = nearbyTypes.has('gold')
        ? 'gold'
        : nearbyTypes.has('silver')
          ? 'silver'
          : 'copper'
      addDensityWall(sector, t, 0.6)
    }

    if (hasTomb) {
      addTomb(tombClose ? 0.2 : 2.0, tombClose ? -1.4 : -2.0)
    }

    if (trail.length >= 2) {
      addWalkTrail(trail.slice(-48))
    }

    function addVein(color, x, y, z, rotZ) {
      const mat = new THREE.MeshStandardMaterial({
        color,
        emissive: new THREE.Color(color),
        emissiveIntensity: 1.1,
        roughness: 0.3,
        metalness: 0.55,
      })
      const vein = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 0.22), mat)
      vein.position.set(x, y, z)
      vein.rotation.z = rotZ
      root.add(vein)
      const glow = new THREE.PointLight(color, 1.1, 7)
      glow.position.set(x, y, z)
      root.add(glow)
    }

    if (nearbyTypes.has('gold')) addVein(0xe2b13c, -1.4, 1.85, -2.2, -0.35)
    if (nearbyTypes.has('silver')) addVein(0xc9d2db, 1.3, 1.5, -1.6, 0.28)
    if (nearbyTypes.has('copper')) addVein(0xc67a3a, 0.1, 2.05, -2.8, -0.12)

    const dustGeo = new THREE.BufferGeometry()
    const dustCount = 90
    const positions = new Float32Array(dustCount * 3)
    for (let i = 0; i < dustCount; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 7
      positions[i * 3 + 1] = 0.3 + Math.random() * 2.8
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    const dust = new THREE.Points(
      dustGeo,
      new THREE.PointsMaterial({
        color: 0xd2c4a8,
        size: 0.045,
        transparent: true,
        opacity: 0.4,
      }),
    )
    scene.add(dust)

    let raf = 0
    const t0 = performance.now()
    controls.enabled = !walkMode

    function onKeyDown(e) {
      if (!walkMode) return
      if (e.code === 'KeyW' || e.code === 'ArrowUp') walkRef.current.fwd = 1
      if (e.code === 'KeyS' || e.code === 'ArrowDown') walkRef.current.fwd = -1
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') walkRef.current.strafe = -1
      if (e.code === 'KeyD' || e.code === 'ArrowRight') walkRef.current.strafe = 1
    }
    function onKeyUp(e) {
      if (
        e.code === 'KeyW' ||
        e.code === 'ArrowUp' ||
        e.code === 'KeyS' ||
        e.code === 'ArrowDown'
      ) {
        walkRef.current.fwd = 0
      }
      if (
        e.code === 'KeyA' ||
        e.code === 'ArrowLeft' ||
        e.code === 'KeyD' ||
        e.code === 'ArrowRight'
      ) {
        walkRef.current.strafe = 0
      }
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)

    function onResize() {
      const w = mount.clientWidth || width
      const h = Math.max(mount.clientHeight || height, 280)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h, false)
    }
    const ro = new ResizeObserver(onResize)
    ro.observe(mount)
    onResize()
    // Sekme tekrar görünür olunca boyut sıfırlanmasın
    requestAnimationFrame(onResize)

    function animate(now) {
      raf = requestAnimationFrame(animate)
      const t = (now - t0) / 1000
      const base =
        kind === 'chamber' ? 4.0 - absDepth * 1.1 : 3.0 - absDepth * 0.9
      lamp.intensity = base * (0.93 + Math.sin(t * 2.8) * 0.07)
      dust.rotation.y = t * 0.025
      for (const p of pulseLights) {
        const phase = p.phase || 2.2
        p.light.intensity = p.base * (0.75 + Math.sin(t * phase) * 0.25)
      }

      if (walkMode) {
        const speed = 0.045
        const dir = new THREE.Vector3()
        camera.getWorldDirection(dir)
        dir.y = 0
        dir.normalize()
        const right = new THREE.Vector3().crossVectors(dir, camera.up).normalize()
        camera.position.addScaledVector(dir, walkRef.current.fwd * speed)
        camera.position.addScaledVector(right, walkRef.current.strafe * speed)
        camera.position.y = Math.max(1.2, Math.min(2.4, camera.position.y))
        camera.position.x = Math.max(-2.4, Math.min(2.4, camera.position.x))
        camera.position.z = Math.max(-22, Math.min(3.5, camera.position.z))
        controls.target.copy(camera.position).add(dir.multiplyScalar(2))
      }

      controls.update()
      renderer.render(scene, camera)
    }
    animate(t0)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      controls.dispose()
      renderer.dispose()
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose()
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose())
          else obj.material.dispose()
        }
      })
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement)
      }
    }
  }, [
    probe,
    depth,
    kind,
    sector,
    nearbyTypes,
    walkMode,
    densitySide,
    densityType,
    hasTomb,
    hasPortal,
    syncGen,
    trailKey,
  ])

  useEffect(() => {
    if (!active) return undefined
    const id = requestAnimationFrame(() => {
      window.dispatchEvent(new Event('resize'))
    })
    return () => cancelAnimationFrame(id)
  }, [active, syncGen])

  if (!probe) {
    return (
      <section className="ug-panel ug-empty">
        <div className="panel-head">
          <h2>Yeraltı 3D</h2>
          <p>Koordinat girin — 3D galeri burada açılır.</p>
        </div>
        <div className="ug-placeholder">
          <span>Görüntü bekleniyor…</span>
        </div>
      </section>
    )
  }

  const room = probe.room
  const title =
    kind === 'rock'
      ? 'Kaya kütlesi'
      : kind === 'shaft'
        ? 'Kuyu bacası'
        : kind === 'chamber'
          ? room?.name || 'Salon'
          : room?.name || 'Galeri'
  const closest = probe.nearby[0]
  const portal = probe.nearbyPortals?.[0]
  const tomb = probe.nearbyTombs?.[0]
  const dens = probe.density
  const metersBelow = Math.abs(Number(depth) || 0)

  return (
    <section className="ug-panel">
      <div className="panel-head">
        <h2>Yeraltı 3D</h2>
        <p>Yoğunluk · kapı · mezar · yüzeyden derinlik</p>
      </div>
      {walkMode && (
        <p className="live-badge ug-walk-hint">
          Yürüme açık · W A S D · sarı iz = yürüyüş yolu
        </p>
      )}
      {trail.length > 1 && (
        <p className="live-badge ug-walk-hint">
          İz {trail.length} nokta · 3D’de lahit ve yol görünür
        </p>
      )}

      <div className="ug-scene ug-scene-3d">
        <div className="ug-canvas-host" ref={mountRef} />
        <div className="ug-hud">
          <div className="ug-hud-title">{title}</div>
          <div className="ug-hud-meta">
            <span>
              X {formatCoord(probe.x)} · Y {formatCoord(probe.y)}
            </span>
            <span>{levelLabel}</span>
            <span>Yüzeyin {metersBelow} m altı</span>
            {room && sector && <span>Oda {sector} taraf</span>}
          </div>
          {dens && (
            <div className="ug-hud-ore">
              <i
                style={{
                  background: mineralMeta[dens.type]?.color || '#6b5344',
                }}
              />
              {dens.label || mineralMeta[dens.type]?.label} · {dens.side} taraf ·
              yoğunluk {(dens.value * 100).toFixed(0)}%
            </div>
          )}
          {closest && (
            <div className="ug-hud-ore">
              <i style={{ background: mineralMeta[closest.type]?.color }} />
              {mineralMeta[closest.type]?.label} · {closest.distance.toFixed(1)}{' '}
              m
            </div>
          )}
          {portal && (
            <div className="ug-hud-door">
              {portal.role === 'exit' ? 'Çıkış' : portal.role === 'enter' ? 'Giriş' : 'Kapı'}
              : {portal.name} · X {formatCoord(portal.x)}, Y{' '}
              {formatCoord(portal.y)} · {portal.note}
            </div>
          )}
          {tomb && (
            <div className="ug-hud-tomb">
              Mezar: {tomb.name} · X {formatCoord(tomb.x)}, Y{' '}
              {formatCoord(tomb.y)} · {tomb.distance.toFixed(1)} m
            </div>
          )}
          {kind === 'rock' && (
            <div className="ug-hud-warn">Galeri dışında — sağlam kaya</div>
          )}
        </div>
        <div
          className="ug-load-bar"
          key={`${probe.x}-${probe.y}-${depth}-${kind}-${hasTomb}`}
        />
      </div>
    </section>
  )
}
