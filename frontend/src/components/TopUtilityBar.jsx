function TopUtilityBar({ onAction }) {
  return (
    <div className="top-utility-bar">
      <div className="utility-actions">
        <button className="utility-action" onClick={() => onAction("task")}><span>＋</span> Quick Task</button>
        <button className="utility-action" onClick={() => onAction("schedule")}><span>◷</span> Schedule Block</button>
        <button className="utility-action" onClick={() => onAction("dump")}><span>ϟ</span> Dump Idea</button>
        <button className="utility-action utility-action-focus" onClick={() => onAction("sprint")}><span>◉</span> Start Sprint</button>
      </div>
    </div>
  );
}

export default TopUtilityBar;
