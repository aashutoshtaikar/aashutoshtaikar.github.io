import PropTypes from "prop-types";
import { boundsOf, textBounds } from "./geometry";

const pointType = PropTypes.shape({ x: PropTypes.number.isRequired, y: PropTypes.number.isRequired });
const itemType = PropTypes.shape({
  id: PropTypes.number,
  type: PropTypes.string.isRequired,
  points: PropTypes.arrayOf(pointType).isRequired,
  text: PropTypes.string,
});

function Drawing({ item }) {
  const { type, points } = item;
  const { left, top, right, bottom } = boundsOf(points);
  const width = right - left;
  const height = bottom - top;
  const centerX = left + width / 2;
  const centerY = top + height / 2;

  switch (type) {
    case "rectangle":
      return <rect x={left} y={top} width={width} height={height} rx="3" />;
    case "ellipse":
      return <ellipse cx={centerX} cy={centerY} rx={width / 2} ry={height / 2} />;
    case "triangle":
      return <polygon points={`${centerX},${top} ${right},${bottom} ${left},${bottom}`} />;
    case "diamond":
      return <polygon points={`${centerX},${top} ${right},${centerY} ${centerX},${bottom} ${left},${centerY}`} />;
    case "line":
      return <line x1={points[0].x} y1={points[0].y} x2={points[1].x} y2={points[1].y} />;
    case "pen":
      if (points.length === 1) return <circle cx={left} cy={top} r="1.2" />;
      return <polyline points={points.map(({ x, y }) => `${x},${y}`).join(" ")} />;
    default:
      return null;
  }
}

Drawing.propTypes = { item: itemType.isRequired };

export default function BoardItem({ item, isEditing = false, preview = false, selected = false, onEdit, onFinish }) {
  const { left, top, right, bottom } = textBounds(item);
  const drawingBounds = item.type === "text" ? { left, top, right, bottom } : boundsOf(item.points);
  const className = `jot-item jot-item-${item.type}${preview ? " jot-preview" : ""}`;

  return (
    <g className={className} data-board-item={item.id} tabIndex={preview || isEditing ? undefined : 0}
      role={preview || isEditing ? undefined : "button"}
      aria-label={preview || isEditing ? undefined : `Edit ${item.type} text`}
      onKeyDown={(event) => {
        if (preview || isEditing || !["Enter", " "].includes(event.key)) return;
        event.preventDefault();
        onEdit(item.id);
      }}>
      <Drawing item={item} />
      {selected && !isEditing && (
        <rect className="jot-selection" aria-hidden="true"
          x={drawingBounds.left - 4} y={drawingBounds.top - 4}
          width={drawingBounds.right - drawingBounds.left + 8}
          height={drawingBounds.bottom - drawingBounds.top + 8} rx="3" />
      )}
      {(isEditing || item.text) && (
        <foreignObject x={left} y={top} width={right - left} height={bottom - top}
          className={isEditing ? "jot-text-editor" : "jot-label"}>
          {isEditing ? (
            <textarea
              aria-label="Board text"
              autoFocus
              defaultValue={item.text}
              placeholder="Type here"
              onBlur={(event) => onFinish(item.id, event.target.value)}
              onKeyDown={(event) => {
                if (event.nativeEvent.isComposing) return;
                if (event.key === "Escape") {
                  event.preventDefault();
                  onFinish(item.id, item.text);
                } else if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  event.target.blur();
                }
              }}
            />
          ) : (
            <div className="jot-label-content">{item.text}</div>
          )}
        </foreignObject>
      )}
    </g>
  );
}

BoardItem.propTypes = {
  item: itemType.isRequired,
  isEditing: PropTypes.bool,
  preview: PropTypes.bool,
  selected: PropTypes.bool,
  onEdit: PropTypes.func,
  onFinish: PropTypes.func,
};
