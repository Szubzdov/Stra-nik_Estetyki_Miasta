type AlertAction = "police" | "ambulance" | "fire" | "false_alarm";

interface Props {
  id: string;
  onAction: (reportId: string, action: AlertAction) => void;
}

interface ActionButtonProps {
  onClick: () => void;
  color: "red" | "orange" | "yellow";
  icon: string;
  label: string;
  sublabel: string;
}

const COLOR_MAP = {
  red: "bg-red-600 hover:bg-red-500 shadow-[0_4px_20px_rgba(239,68,68,0.3)]",
  orange:
    "bg-orange-600 hover:bg-orange-500 shadow-[0_4px_20px_rgba(249,115,22,0.3)]",
  yellow:
    "bg-yellow-600 hover:bg-yellow-500 shadow-[0_4px_20px_rgba(234,179,8,0.3)]",
};

function ActionButton({
  onClick,
  color,
  icon,
  label,
  sublabel,
}: ActionButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white transition-all active:scale-[0.98] ${COLOR_MAP[color]}`}
    >
      <span className="text-xl shrink-0">{icon}</span>
      <div className="text-left">
        <p className="text-sm font-bold leading-tight">{label}</p>
        <p className="text-xs text-white/60">{sublabel}</p>
      </div>
    </button>
  );
}

export default function FastReaction({ onAction, id }: Props) {
  return (
    <div className="shrink-0 p-6 border-t border-white/5 bg-black/30">
      <p className="text-xs text-white/30 uppercase tracking-wider mb-3">
        Szybka reakcja
      </p>
      <div className="flex flex-col gap-2">
        <ActionButton
          onClick={() => onAction(id, "police")}
          color="red"
          icon="🚔"
          label="Przekaż do Policji"
          sublabel="Zadzwoń: 997"
        />
        <ActionButton
          onClick={() => onAction(id, "ambulance")}
          color="orange"
          icon="🚑"
          label="Wezwij Pogotowie"
          sublabel="Zadzwoń: 999"
        />
        <ActionButton
          onClick={() => onAction(id, "fire")}
          color="yellow"
          icon="🚒"
          label="Rozważ wezwanie Straży Pożarnej"
          sublabel="Zadzwoń: 998"
        />
        <button
          onClick={() => onAction(id, "false_alarm")}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-white/8 bg-white/3 hover:bg-white/6 text-white/50 hover:text-white/70 transition-colors text-left"
        >
          <span className="text-lg">✕</span>
          <span className="text-sm font-medium">
            Oznacz jako fałszywy alarm
          </span>
        </button>
      </div>
    </div>
  );
}
