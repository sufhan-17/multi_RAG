"use client";

import { Canvas } from "@react-three/fiber";
import Scene from "./components/Scene";
import Interface from "./components/Interface";

export default function Home() {
    return (
        <main className="relative w-full h-screen bg-[#050505] overflow-hidden">
            {/* 3D WebGL Context */}
            <div className="absolute inset-0 z-0">
                <Canvas camera={{ position: [0, 0, 10], fov: 50 }}>
                    <Scene />
                </Canvas>
            </div>

            {/* HTML / Framer Motion UI Overlay */}
            <div className="absolute inset-0 z-10 pointer-events-none">
                <Interface />
            </div>
        </main>
    );
}