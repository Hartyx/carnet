import { NavLink } from "react-router-dom";
import { FileText, History, Receipt, ShieldCheck } from "lucide-react";
import { SUPER_ADMIN_ROUTES } from "../../lib/routes";

const TABS = [
  { to: SUPER_ADMIN_ROUTES.approvals, label: "Comptes", icon: ShieldCheck },
  { to: SUPER_ADMIN_ROUTES.descriptions, label: "Descriptions", icon: FileText },
  { to: SUPER_ADMIN_ROUTES.history, label: "Historique d'activité", icon: History },
  { to: SUPER_ADMIN_ROUTES.transactions, label: "Transactions", icon: Receipt },
] as const;

export function SuperAdminTabs(): JSX.Element {
  return (
    <nav
      aria-label="Sections Super Admin"
      className="flex flex-wrap gap-2 border-b border-beige pb-4"
    >
      {TABS.map((tab) => {
        const Icon = tab.icon;
        return (
          <NavLink
            key={tab.to}
            to={tab.to}
            end
            className={({ isActive }) =>
              `inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
                isActive
                  ? "bg-noir text-creme"
                  : "border border-beige bg-white text-marron hover:border-marron"
              }`
            }
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{tab.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
