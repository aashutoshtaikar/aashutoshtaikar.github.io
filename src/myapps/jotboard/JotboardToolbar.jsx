import PropTypes from "prop-types";

const tools = [
  ["select", "Select", "M5 3l14 10-7 1-3 7z"],
  ["pen", "Pen", "M4 20l4-1L20 7l-3-3L5 16z M15 6l3 3"],
  ["eraser", "Eraser", "M4 14l8-9a2 2 0 0 1 3 0l5 5a2 2 0 0 1 0 3l-6 7H9z M8 10l8 8 M14 20h7"],
  ["rectangle", "Rectangle", "M4 6h16v12H4z"],
  ["ellipse", "Ellipse", "M20 12c0 4-4 7-8 7s-8-3-8-7 4-7 8-7 8 3 8 7z"],
  ["triangle", "Triangle", "M12 4l9 16H3z"],
  ["diamond", "Diamond", "M12 3l9 9-9 9-9-9z"],
  ["line", "Line", "M5 19L19 5"],
  ["text", "Text", "M5 7V5h14v2 M12 5v14 M8 19h8"],
  ["pan", "Pan", "M12 3v18 M3 12h18 M9 6l3-3 3 3 M9 18l3 3 3-3 M6 9l-3 3 3 3 M18 9l3 3-3 3"],
];

function ToolbarIcon({ path }) {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

ToolbarIcon.propTypes = { path: PropTypes.string.isRequired };

export default function JotboardToolbar({ tool, onToolChange, autoShape, onAutoShape, rightClickText, onRightClickText, gestureErase, onGestureErase }) {
  return (
    <aside className="jot-toolbar" aria-label="Drawing tools">
      {tools.map(([value, label, path]) => (
        <button key={value} type="button" aria-pressed={tool === value} onClick={() => onToolChange(value)}>
          <ToolbarIcon path={path} /><span>{label}</span>
        </button>
      ))}
      <div className="jot-tool-divider" />
      <button type="button" aria-pressed={autoShape} onClick={onAutoShape}>
        <ToolbarIcon path="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z M18 14v6 M15 17h6" />
        <span>Auto shape</span>
      </button>
      <button type="button" aria-pressed={rightClickText} onClick={onRightClickText}>
        <ToolbarIcon path="M19 13v-3a7 7 0 0 0-14 0v4a7 7 0 0 0 7 7 M12 3v7 M16 15h6 M19 15v6" />
        <span>Right-click text</span>
      </button>
      <button type="button" aria-pressed={gestureErase} onClick={onGestureErase} title="Draw two Z strokes over an object to erase it">
        <ToolbarIcon path="M3 5h10l-10 7h10 M11 13h10l-10 7h10" />
        <span>Gesture erase</span>
      </button>
    </aside>
  );
}

JotboardToolbar.propTypes = {
  tool: PropTypes.string.isRequired,
  onToolChange: PropTypes.func.isRequired,
  autoShape: PropTypes.bool.isRequired,
  onAutoShape: PropTypes.func.isRequired,
  rightClickText: PropTypes.bool.isRequired,
  onRightClickText: PropTypes.func.isRequired,
  gestureErase: PropTypes.bool.isRequired,
  onGestureErase: PropTypes.func.isRequired,
};
