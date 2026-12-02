import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, ExternalLink, Loader2, Save } from "lucide-react";
import { Link } from "react-router-dom";
import { SuperAdminTabs } from "../../components/admin/SuperAdminTabs";
import { useStoreSettings } from "../../context/StoreContext";
import { updateSiteContent } from "../../services/dataService";

export function SuperAdminSitePage(): JSX.Element {
  const { settings, refreshSettings } = useStoreSettings();
  const [tagline, setTagline] = useState(settings.siteTagline);
  const [description, setDescription] = useState(settings.siteDescription);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    document.title = "Description du site — Super Admin CARNET";
  }, []);

  useEffect(() => {
    setTagline(settings.siteTagline);
    setDescription(settings.siteDescription);
  }, [settings.siteTagline, settings.siteDescription]);

  const dirty =
    tagline.trim() !== settings.siteTagline ||
    description.trim() !== settings.siteDescription;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await updateSiteContent({
        siteTagline: tagline,
        siteDescription: description,
      });
      await refreshSettings();
      setFeedback({
        type: "success",
        text: "La description du site a été mise à jour.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Enregistrement impossible.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-noir sm:text-4xl">
          Description du site
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-marron/80">
          Textes de présentation de la boutique, affichés sur l&apos;accueil, dans
          le pied de page et dans la description vue par les moteurs de
          recherche. Réservé au Super Administrateur.
        </p>
      </div>

      <SuperAdminTabs />

      {feedback && (
        <div
          role="alert"
          className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-red-200 bg-red-50 text-red-900"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
          ) : (
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="space-y-6 rounded-2xl border border-beige bg-white p-6 shadow-card sm:p-8"
      >
        <div>
          <label
            htmlFor="tagline"
            className="block text-xs font-semibold uppercase tracking-[0.12em] text-marron"
          >
            Accroche (titre de l&apos;accueil)
          </label>
          <input
            id="tagline"
            type="text"
            required
            maxLength={120}
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            className="mt-2 w-full rounded-lg border border-beige bg-creme/30 px-4 py-3 font-serif text-lg text-noir focus:border-terracotta focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="siteDescription"
            className="block text-xs font-semibold uppercase tracking-[0.12em] text-marron"
          >
            Description du site
          </label>
          <textarea
            id="siteDescription"
            rows={7}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-2 w-full rounded-lg border border-beige bg-creme/30 px-4 py-3 text-sm leading-relaxed text-noir focus:border-terracotta focus:bg-white focus:outline-none"
          />
          <p className="mt-1 text-[11px] text-marron/65">
            {description.trim().length} caractères
            {dirty ? " • modifications non enregistrées" : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-marron hover:text-noir"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Voir le résultat sur le site</span>
          </Link>
          <button
            type="submit"
            disabled={saving || !dirty}
            className="inline-flex items-center gap-2 rounded-lg bg-terracotta px-7 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-terracotta-dark disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>Enregistrer</span>
          </button>
        </div>
      </form>
    </div>
  );
}
