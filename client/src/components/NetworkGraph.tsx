import { useRef, useEffect, useCallback, useState } from "react";
import ForceGraph2D from "react-force-graph-2d";
import type {
  ForceGraphMethods,
  NodeObject,
  LinkObject,
} from "react-force-graph-2d";
import type { AlumniNode, AlumniEdge, GraphData } from "@shared/schema";
import { getDepartmentColor } from "@/lib/graphUtils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  User,
  Briefcase,
  MapPin,
  Mail,
} from "lucide-react";

interface NetworkGraphProps {
  graphData: GraphData;
  onNodeClick?: (node: AlumniNode) => void;
}

export function NetworkGraph({ graphData, onNodeClick }: NetworkGraphProps) {
  const graphRef = useRef<ForceGraphMethods>();
  const [hoveredNode, setHoveredNode] = useState<AlumniNode | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (graphRef.current) {
      graphRef.current.d3Force("charge")?.strength(-300);
      graphRef.current.d3Force("link")?.distance(80);
      graphRef.current.zoomToFit(400, 50);
    }
  }, [graphData]);

  // react-force-graph calls onNodeHover with (node, previousNode)
  const handleNodeHover = useCallback(
    (node: NodeObject | null, previousNode: NodeObject | null) => {
      if (node) {
        setHoveredNode(node as AlumniNode);
        // We don't receive a mouse event here from the library; position tooltip
        // at a stable spot relative to the container as a simple fallback.
        const container = containerRef.current;
        if (container) {
          setTooltipPos({ x: Math.floor(container.clientWidth / 2), y: 60 });
        } else {
          setTooltipPos({ x: 100, y: 60 });
        }
      } else {
        setHoveredNode(null);
      }
    },
    []
  );

  const handleZoomIn = useCallback(() => {
    if (graphRef.current) {
      const zoom = graphRef.current.zoom();
      graphRef.current.zoom(zoom * 1.2, 400);
    }
  }, []);

  const handleZoomOut = useCallback(() => {
    if (graphRef.current) {
      const zoom = graphRef.current.zoom();
      graphRef.current.zoom(zoom / 1.2, 400);
    }
  }, []);

  const handleFitView = useCallback(() => {
    if (graphRef.current) {
      graphRef.current.zoomToFit(400, 50);
    }
  }, []);

  const drawNode = useCallback(
    (node: NodeObject, ctx: CanvasRenderingContext2D) => {
      const alumniNode = node as AlumniNode;
      const size = 3 + alumniNode.connections / 5;
      const color = getDepartmentColor(alumniNode.department);

      // Draw node circle
      ctx.beginPath();
      ctx.arc(node.x!, node.y!, size, 0, 2 * Math.PI);
      ctx.fillStyle = color;
      ctx.fill();

      // Draw glow effect on hover
      if (hoveredNode?.id === alumniNode.id) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Outer glow
        ctx.beginPath();
        ctx.arc(node.x!, node.y!, size + 3, 0, 2 * Math.PI);
        ctx.strokeStyle = color + "40";
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    },
    [hoveredNode]
  );

  const drawLink = useCallback(
    (link: LinkObject, ctx: CanvasRenderingContext2D) => {
      const alumniLink = link as AlumniEdge & LinkObject;
      const sourceNode = link.source as AlumniNode & NodeObject;
      const targetNode = link.target as AlumniNode & NodeObject;

      // Coordinates can be 0 which is falsy; only bail out when they are null/undefined
      if (
        sourceNode.x == null ||
        sourceNode.y == null ||
        targetNode.x == null ||
        targetNode.y == null
      )
        return;

      const opacity = alumniLink.similarity / 100;

      ctx.beginPath();
      ctx.moveTo(sourceNode.x, sourceNode.y);
      ctx.lineTo(targetNode.x, targetNode.y);
      ctx.strokeStyle = `rgba(148, 163, 184, ${opacity * 0.3})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    },
    []
  );

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full bg-background"
      data-testid="container-graph"
    >
      <ForceGraph2D
        ref={graphRef}
        graphData={graphData}
        nodeId="id"
        nodeLabel={() => ""}
        nodeCanvasObject={drawNode}
        linkCanvasObject={drawLink}
        onNodeClick={(node) => onNodeClick?.(node as AlumniNode)}
        onNodeHover={handleNodeHover}
        enableZoomInteraction={true}
        enablePanInteraction={true}
        width={containerRef.current?.clientWidth}
        height={containerRef.current?.clientHeight}
        backgroundColor="transparent"
      />

      {/* Zoom Controls */}
      <div className="absolute bottom-6 right-6 flex flex-col gap-2">
        <Button
          size="icon"
          variant="secondary"
          onClick={handleZoomIn}
          data-testid="button-zoom-in"
        >
          <ZoomIn className="w-4 h-4" />
        </Button>
        <Button
          size="icon"
          variant="secondary"
          onClick={handleZoomOut}
          data-testid="button-zoom-out"
        >
          <ZoomOut className="w-4 h-4" />
        </Button>
        <Button
          size="icon"
          variant="secondary"
          onClick={handleFitView}
          data-testid="button-fit-view"
        >
          <Maximize2 className="w-4 h-4" />
        </Button>
      </div>

      {/* Tooltip */}
      {hoveredNode && (
        <Card
          className="fixed z-50 p-4 w-80 shadow-lg"
          style={{
            left: tooltipPos.x + 15,
            top: tooltipPos.y - 20,
            pointerEvents: "none",
          }}
          data-testid="card-node-tooltip"
        >
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-base text-foreground truncate">
                  {hoveredNode.name}
                </h3>
                <p className="text-sm text-muted-foreground truncate">
                  {hoveredNode.jobTitle}
                </p>
              </div>
              <Badge
                className="shrink-0"
                style={{
                  backgroundColor: getDepartmentColor(hoveredNode.department),
                }}
              >
                {hoveredNode.connections}
              </Badge>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Briefcase className="w-3 h-3 shrink-0" />
                <span className="truncate">{hoveredNode.currentEmployer}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="w-3 h-3 shrink-0" />
                <span className="truncate">{hoveredNode.location}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <User className="w-3 h-3 shrink-0" />
                <span className="truncate">{hoveredNode.department}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-1">
              {hoveredNode.skills.slice(0, 4).map((skill, idx) => (
                <Badge key={idx} variant="secondary" className="text-xs">
                  {skill}
                </Badge>
              ))}
              {hoveredNode.skills.length > 4 && (
                <Badge variant="secondary" className="text-xs">
                  +{hoveredNode.skills.length - 4} more
                </Badge>
              )}
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
