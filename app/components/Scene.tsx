"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Float, Stars, OrbitControls } from "@react-three/drei";
import * as THREE from "three";

export default function Scene() {
    const coreRef = useRef<THREE.Mesh>(null);

    // Slowly rotate the central engine core
    useFrame((state, delta) => {
        if (coreRef.current) {
            coreRef.current.rotation.y += delta * 0.2;
            coreRef.current.rotation.x += delta * 0.1;
        }
    });

    return (
        <>
            <ambientLight intensity={0.2} />
            <directionalLight position={[5, 5, 5]} intensity={1.5} color="#4f46e5" />
            <directionalLight position={[-5, -5, -5]} intensity={1} color="#e11d48" />

            {/* Background Particles representing knowledge nodes */}
            <Stars radius={50} depth={50} count={3000} factor={4} saturation={1} fade speed={1} />

            {/* The Engine Core */}
            <Float speed={2} rotationIntensity={1} floatIntensity={2}>
                <mesh ref={coreRef}>
                    <icosahedronGeometry args={[2, 1]} />
                    <meshStandardMaterial
                        color="#111111"
                        wireframe
                        emissive="#4f46e5"
                        emissiveIntensity={0.5}
                    />
                </mesh>
            </Float>

            {/* Allows the user to click and drag the 3D background */}
            <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} />
        </>
    );
}