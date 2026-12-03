"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

// Dynamically load the 2D force graph with SSR completely disabled
const ForceGraph2D = dynamic(() => import("react-force-graph-2d"), { ssr: false });

interface GraphVisualizerProps {
    graphData: { nodes: any[]; links: any[] } | null;
}

export default function GraphVisualizer({ graphData }: GraphVisualizerProps) {
    if (!graphData) {
        return (
            <div className="flex flex-col items-center justify-center h-[200px] rounded-xl border border-white/10 bg-black/40 text-gray-500 text-xs gap-2">
                <span className="text-2xl">🕸️</span>
                <span>Submit a query to visualize the knowledge graph.</span>
            </div>
        );
    }

    if (graphData.nodes.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-[200px] rounded-xl border border-white/10 bg-black/40 text-gray-500 text-xs gap-2">
                <span className="text-2xl">🔍</span>
                <span>No graph nodes found for this query.</span>
            </div>
        );
    }

    return (
        <div className="w-full h-[350px] rounded-xl overflow-hidden border border-white/10 bg-black/60 backdrop-blur-md relative">
            <ForceGraph2D
                width={400}
                height={350}
                graphData={graphData}
                nodeRelSize={5}
                linkColor={() => "rgba(255, 255, 255, 0.4)"}
                backgroundColor="#00000000"
                nodeCanvasObject={(node: any, ctx, globalScale) => {
                    const label = node.id || "";
                    const fontSize = Math.max(8, 12 / globalScale);
                    ctx.font = `bold ${fontSize}px Sans-Serif`;
                    const textWidth = ctx.measureText(label).width;
                    const pad = fontSize * 0.3;
                    const bw = textWidth + pad * 2;
                    const bh = fontSize + pad * 2;

                    // Pill background
                    ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
                    ctx.beginPath();
                    ctx.roundRect(node.x - bw / 2, node.y - bh / 2, bw, bh, bh / 2);
                    ctx.fill();

                    // Border
                    ctx.strokeStyle = node.group === "Author" ? "#6366f1" : "#10b981";
                    ctx.lineWidth = 1 / globalScale;
                    ctx.stroke();

                    // Label text
                    ctx.textAlign = "center";
                    ctx.textBaseline = "middle";
                    ctx.fillStyle = node.group === "Author" ? "#a5b4fc" : "#6ee7b7";
                    ctx.fillText(label, node.x, node.y);

                    node.__bckgDimensions = [bw, bh];
                }}
                nodePointerAreaPaint={(node: any, color, ctx) => {
                    ctx.fillStyle = color;
                    const d = node.__bckgDimensions;
                    d && ctx.fillRect(node.x - d[0] / 2, node.y - d[1] / 2, d[0], d[1]);
                }}
                linkDirectionalArrowLength={4}
                linkDirectionalArrowRelPos={1}
            />
        </div>
    );
}