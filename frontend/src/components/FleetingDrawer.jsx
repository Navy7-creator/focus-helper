import { useState } from "react";
import ConvertThoughtModal from "./ConvertThoughtModal";

function FleetingDrawer({ thoughts, onClose, onDeleteThought, onConvertToTask }) {
  const [selectedThought, setSelectedThought] = useState(null);

  return (
    <div className="drawer-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <aside className="fleeting-drawer" role="dialog" aria-modal="true" aria-labelledby="fleeting-drawer-title">
        <div className="drawer-heading">
          <div>
            <span className="panel-kicker">Inbox</span>
            <h2 id="fleeting-drawer-title">Fleeting thoughts</h2>
          </div>
          <button className="micro-icon-button" onClick={onClose} title="Close">✕</button>
        </div>
        <div className="drawer-list">
          {thoughts.length === 0 ? (
            <p className="empty-state">Your inbox is clear.</p>
          ) : thoughts.map((thought) => (
            <article className="drawer-thought" key={thought.id}>
              <p>{thought.text}</p>
              <small>{new Date(thought.capturedAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</small>
              <div className="drawer-thought-actions">
                <button className="micro-button" onClick={() => setSelectedThought(thought)}>+ Convert</button>
                <button className="micro-icon-button" onClick={() => onDeleteThought(thought.id)} title="Delete thought">✕</button>
              </div>
            </article>
          ))}
        </div>
      </aside>
      {selectedThought && (
        <ConvertThoughtModal
          thought={selectedThought}
          onClose={() => setSelectedThought(null)}
          onSubmit={async (task) => {
            await onConvertToTask(selectedThought, task);
            setSelectedThought(null);
          }}
        />
      )}
    </div>
  );
}

export default FleetingDrawer;
