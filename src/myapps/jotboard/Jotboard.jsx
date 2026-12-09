import { useId, useLayoutEffect, useRef, useState } from "react";
import BoardItem from "./BoardItem";
import JotboardToolbar from "./JotboardToolbar";
import { boundsOf, growCanvas, INITIAL_CANVAS, isZStroke, itemsAlongStroke, recognizeShape, textBounds } from "./geometry";
import "./Jotboard.css";

export default function Jotboard() {
  const [tool, setTool] = useState("pen");
  const [autoShape, setAutoShape] = useState(false);
  const [rightClickText, setRightClickText] = useState(false);
  const [gestureErase, setGestureErase] = useState(false);
  const [canvas, setCanvas] = useState(INITIAL_CANVAS);
  const [items, setItems] = useState([]);
  const [preview, setPreview] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const viewportRef = useRef(null);
  const svgRef = useRef(null);
  const previousCanvas = useRef(canvas);
  const gesture = useRef(null);
  const pendingZ = useRef(null);
  const nextId = useRef(1);
  const gridId = useId();

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    viewport.scrollLeft += previousCanvas.current.left - canvas.left;
    viewport.scrollTop += previousCanvas.current.top - canvas.top;
    previousCanvas.current = canvas;
  }, [canvas]);

  function pointFromEvent(event) {
    const rect = svgRef.current.getBoundingClientRect();
    return { x: event.clientX - rect.left + canvas.left, y: event.clientY - rect.top + canvas.top };
  }

  function expandTo(bounds) {
    setCanvas((current) => growCanvas(current, bounds));
  }

  function addText(point) {
    const item = { id: nextId.current++, type: "text", points: [point], text: "" };
    setItems((current) => [...current, item]);
    expandTo(textBounds(item));
    setEditingId(item.id);
  }

  function finishEditing(id, text) {
    setItems((current) => current.flatMap((item) => {
      if (item.id !== id) return [item];
      if (item.type === "text" && !text.trim()) return [];
      return [{ ...item, text }];
    }));
    setEditingId((current) => current === id ? null : current);
  }

  function editItem(id) {
    const item = items.find((entry) => entry.id === id);
    if (!item) return;
    expandTo(textBounds(item));
    setEditingId(id);
  }

  function removeItems(ids) {
    if (!ids.size) return;
    setItems((current) => current.filter((item) => !ids.has(item.id)));
    setSelectedId((current) => ids.has(current) ? null : current);
    setEditingId((current) => ids.has(current) ? null : current);
  }

  function eraseAlong(points) {
    setItems((current) => {
      const hits = new Set(itemsAlongStroke(current, points));
      return current.filter((item) => !hits.has(item));
    });
  }

  function capture(event, action) {
    gesture.current = { ...action, pointerId: event.pointerId };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function startDrawing(event) {
    if (event.button !== 0 || gesture.current || event.target.closest("textarea")) return;

    if (tool === "pan") {
      const viewport = viewportRef.current;
      capture(event, {
        pan: { x: event.clientX, y: event.clientY, left: viewport.scrollLeft, top: viewport.scrollTop },
      });
      return;
    }

    const target = event.target.closest("[data-board-item]");
    const point = pointFromEvent(event);
    if (tool === "eraser") {
      capture(event, { eraseFrom: point });
      eraseAlong([point]);
      return;
    }

    if (tool === "select") {
      const hit = target ? items.find((item) => item.id === Number(target.dataset.boardItem)) :
        itemsAlongStroke(items, [point]).slice(-1)[0];
      setSelectedId(hit?.id ?? null);
      if (hit) {
        viewportRef.current.focus({ preventScroll: true });
        capture(event, { move: { item: hit, from: point } });
      }
      return;
    }

    if (target && !(tool === "pen" && gestureErase)) {
      editItem(Number(target.dataset.boardItem));
      return;
    }

    if (tool === "text") {
      addText(point);
      return;
    }

    const item = { type: tool, points: tool === "pen" ? [point] : [point, point], text: "" };
    capture(event, { item });
    setPreview(item);
  }

  function updateGesture(event) {
    const active = gesture.current;
    if (!active?.item || active.pointerId !== event.pointerId) return null;

    const point = pointFromEvent(event);
    const { item } = active;
    const last = item.points[item.points.length - 1];
    if (last.x === point.x && last.y === point.y) return item;

    const points = item.type === "pen" ? [...item.points, point] : [item.points[0], point];
    active.item = { ...item, points };
    expandTo(boundsOf([point]));
    return active.item;
  }

  function moveDrawing(event) {
    const active = gesture.current;
    if (!active || active.pointerId !== event.pointerId) return;
    if (active.pan) {
      const viewport = viewportRef.current;
      viewport.scrollLeft = active.pan.left + active.pan.x - event.clientX;
      viewport.scrollTop = active.pan.top + active.pan.y - event.clientY;
      return;
    }

    if (active.eraseFrom) {
      const point = pointFromEvent(event);
      eraseAlong([active.eraseFrom, point]);
      active.eraseFrom = point;
      return;
    }

    if (active.move) {
      const { item, from } = active.move;
      const point = pointFromEvent(event);
      const dx = point.x - from.x;
      const dy = point.y - from.y;
      if (!active.move.started && Math.hypot(dx, dy) < 3) return;
      active.move.started = true;
      const points = item.points.map(({ x, y }) => ({ x: x + dx, y: y + dy }));
      setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, points } : entry));
      expandTo(boundsOf(points));
      if (item.type === "text" || item.text) expandTo(textBounds({ ...item, points }));
      return;
    }

    const item = updateGesture(event);
    if (item) setPreview(item);
  }

  function endDrawing(event) {
    const active = gesture.current;
    if (!active || active.pointerId !== event.pointerId) return;
    if (!active.item) {
      moveDrawing(event);
      gesture.current = null;
      return;
    }

    const item = updateGesture(event);
    if (!item) return;
    gesture.current = null;
    setPreview(null);

    if (item.type !== "pen" && item.points.every(({ x, y }) => x === item.points[0].x && y === item.points[0].y)) return;

    const id = nextId.current++;
    const zStroke = gestureErase && item.type === "pen" && isZStroke(item.points);
    if (zStroke) {
      const first = pendingZ.current;
      const hits = itemsAlongStroke(items, item.points).filter((entry) => entry.id !== first?.id);
      const now = performance.now();
      const matched = first && now - first.time < 3000 ? hits.filter((entry) => first.targets.has(entry.id)) : [];
      if (matched.length) {
        removeItems(new Set([first.id, ...matched.map((entry) => entry.id)]));
        pendingZ.current = null;
        return;
      }
      pendingZ.current = { id, time: now, targets: new Set(hits.map((entry) => entry.id)) };
    } else {
      pendingZ.current = null;
    }

    const shape = autoShape && item.type === "pen" && !zStroke ? recognizeShape(item.points) : null;
    const result = { ...item, ...shape, id };
    setItems((current) => [...current, result]);
    expandTo(boundsOf(result.points));
  }

  function cancelDrawing(event) {
    if (gesture.current?.pointerId !== event.pointerId) return;
    gesture.current = null;
    setPreview(null);
  }

  function changeTool(nextTool) {
    setTool(nextTool);
    setSelectedId(null);
    pendingZ.current = null;
  }

  function toggleGestureErase() {
    if (!gestureErase) changeTool("pen");
    pendingZ.current = null;
    setGestureErase(!gestureErase);
  }

  function handleBoardKey(event) {
    if (event.target.closest("textarea") || selectedId === null) return;
    if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      removeItems(new Set([selectedId]));
    } else if (event.key === "Escape") {
      setSelectedId(null);
    } else if (event.key === "Enter" && !event.target.closest("[data-board-item]")) {
      event.preventDefault();
      editItem(selectedId);
    }
  }

  function handleContextMenu(event) {
    if (!rightClickText || event.target.closest("textarea")) return;
    event.preventDefault();
    addText(pointFromEvent(event));
  }

  const width = canvas.right - canvas.left;
  const height = canvas.bottom - canvas.top;

  return (
    <section className="jot-page" aria-labelledby="jot-title">
      <header className="jot-header">
        <h1 id="jot-title">Jotboard</h1>
        <p id="jot-instructions">Use Select to move drawings, Eraser to remove them, or Text to label them.</p>
        {tool === "pen" && gestureErase && <p>Draw two Z strokes over the same object to erase it.</p>}
      </header>
      <div className="jot-workspace">
        <JotboardToolbar tool={tool} onToolChange={changeTool}
          autoShape={autoShape} onAutoShape={() => setAutoShape((enabled) => !enabled)}
          rightClickText={rightClickText} onRightClickText={() => setRightClickText((enabled) => !enabled)}
          gestureErase={gestureErase} onGestureErase={toggleGestureErase} />
        <div className="jot-viewport" ref={viewportRef} tabIndex={0} role="region" aria-label="Scrollable canvas"
          onKeyDown={handleBoardKey}>
          <svg ref={svgRef} className={`jot-canvas jot-tool-${tool}`}
            width={width} height={height} viewBox={`${canvas.left} ${canvas.top} ${width} ${height}`}
            role="group" aria-label="Drawing canvas" aria-describedby="jot-instructions"
            onPointerDown={startDrawing} onPointerMove={moveDrawing} onPointerUp={endDrawing}
            onDoubleClick={(event) => {
              if (tool === "select" && selectedId !== null && !event.target.closest("textarea")) editItem(selectedId);
            }}
            onPointerCancel={cancelDrawing} onLostPointerCapture={cancelDrawing} onContextMenu={handleContextMenu}>
            <defs>
              <pattern id={gridId} width="24" height="24" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1" fill="#cbd5e6" />
              </pattern>
            </defs>
            <rect x={canvas.left} y={canvas.top} width={width} height={height} fill={`url(#${gridId})`} />
            {items.map((item) => (
              <BoardItem key={item.id} item={item} isEditing={editingId === item.id} selected={selectedId === item.id}
                onEdit={editItem} onFinish={finishEditing} />
            ))}
            {preview && <BoardItem item={preview} preview />}
          </svg>
        </div>
      </div>
    </section>
  );
}
