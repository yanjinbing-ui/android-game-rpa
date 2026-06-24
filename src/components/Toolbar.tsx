interface ToolbarProps {
  workflowName: string;
  onNameChange: (name: string) => void;
  onShowPalette: () => void;
  onExport: () => void;
  onImport: () => void;
  onReset: () => void;
}

export default function Toolbar({
  workflowName,
  onNameChange,
  onShowPalette,
  onExport,
  onImport,
  onReset,
}: ToolbarProps) {
  return (
    <header className="toolbar">
      <div className="toolbar-left">
        <span className="toolbar-logo">🤖</span>
        <input
          className="toolbar-name"
          value={workflowName}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="工作流名称"
        />
      </div>
      <div className="toolbar-right">
        <button className="toolbar-btn primary" onClick={onShowPalette}>
          <span>+</span> 添加节点
        </button>
        <button className="toolbar-btn" onClick={onExport} title="导出 JSON">
          📥 导出
        </button>
        <button className="toolbar-btn" onClick={onImport} title="导入 JSON">
          📤 导入
        </button>
        <button className="toolbar-btn" onClick={onReset} title="重置">
          🔄 重置
        </button>
      </div>
    </header>
  );
}
