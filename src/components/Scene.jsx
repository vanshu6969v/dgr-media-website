import React from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

function KitchenGeometry() {
  const group = useRef()
  const nodes = useRef([])
  useFrame((state) => {
    if (!group.current) return
    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, state.pointer.x * 0.12 - 0.35, 0.03)
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, state.pointer.y * -0.05 + 0.06, 0.03)
  })
  const particles = useMemo(() => {
    return Array.from({ length: 38 }, (_, i) => ({
      position: [(Math.random() - 0.5) * 8, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 4],
      scale: 0.018 + (i % 5) * 0.008
    }))
  }, [])

  return (
    <group ref={group} position={[1.2, -0.2, 0]}>
      <mesh position={[0, -1.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8, 5]} />
        <meshStandardMaterial color="#0d2821" metalness={0.25} roughness={0.55} />
      </mesh>
      {[-2.2, -0.8, 0.6, 2].map((x, i) => (
        <mesh key={x} position={[x, -0.15, -1.6]}>
          <boxGeometry args={[1.25, i === 3 ? 2.7 : 2.1, 0.9]} />
          <meshStandardMaterial color={i === 3 ? '#d8d1c3' : '#153e33'} metalness={0.15} roughness={0.28} />
        </mesh>
      ))}
      <mesh position={[0.1, 1.35, -1.58]}>
        <boxGeometry args={[5.8, 0.08, 1.15]} />
        <meshStandardMaterial color="#eee8dc" metalness={0.45} roughness={0.12} />
      </mesh>
      <mesh position={[0.1, 0.78, -1.57]} rotation={[0, 0, 0]}>
        <boxGeometry args={[5.65, 0.055, 1.05]} />
        <meshStandardMaterial color="#f47735" emissive="#6b260c" emissiveIntensity={0.2} metalness={0.4} roughness={0.2} />
      </mesh>
      {particles.map((p, i) => (
        <mesh key={i} position={p.position} ref={(el) => (nodes.current[i] = el)}>
          <sphereGeometry args={[p.scale, 8, 8]} />
          <meshStandardMaterial color={i % 4 === 0 ? '#f47735' : '#f5f0e6'} emissive={i % 4 === 0 ? '#f47735' : '#ffffff'} emissiveIntensity={0.5} />
        </mesh>
      ))}
    </group>
  )
}

export default function Scene() {
  return (
    <Canvas dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }} camera={{ position: [0, 0.4, 6.2], fov: 38 }}>
      <ambientLight intensity={1.2} />
      <directionalLight position={[4, 6, 5]} intensity={3} color="#fff4d7" />
      <pointLight position={[-3, 1, 2]} intensity={12} distance={8} color="#f47735" />
      <KitchenGeometry />
    </Canvas>
  )
}
