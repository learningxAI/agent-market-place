import { Link } from "react-router-dom";

const STATUS_STYLES = {
  live: "bg-[#EDF4EC] text-good",
  pending: "bg-[#FBF0DD] text-[#8A5A16]",
  rejected: "bg-[#F7E9E7] text-bad",
  paused: "bg-[#EFEDE6] text-muted",
};

export function StatusPill({ status }) {
  const cls = STATUS_STYLES[status] || STATUS_STYLES.pending;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-mono uppercase tracking-wide ${cls}`}>
      {status}
    </span>
  );
}

export default function AgentCard({ agent, showStatus = false }) {
  return (
    <Link
      to={`/agent/${agent.id}`}
      className="group text-left bg-card border border-line hover:border-ink transition-colors rounded-sm p-5 flex flex-col gap-4"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-sm bg-ink text-paper flex items-center justify-center font-mono text-sm">
            {agent.name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="font-semibold text-ink text-[15px]">{agent.name}</div>
            <div className="text-[11px] font-mono uppercase tracking-wide text-muted">{agent.category}</div>
          </div>
        </div>
        {showStatus && <StatusPill status={agent.status} />}
      </div>
      <p className="text-[13.5px] leading-relaxed text-ink/80 line-clamp-3">{agent.tagline}</p>
      <div className="mt-auto pt-3 border-t border-line flex items-center justify-between">
        <div className="font-mono text-[13px] text-ink">
          ${agent.price}
          <span className="text-muted">/mo</span>
        </div>
        <div className="flex items-center gap-1 text-[12px] text-muted group-hover:text-ink transition-colors">
          View details →
        </div>
      </div>
    </Link>
  );
}
