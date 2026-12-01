import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  QrCode,
  Save,
  Upload,
} from "lucide-react";
import { useStoreSettings } from "../../context/StoreContext";
import { updateStoreSettings } from "../../services/dataService";
import { uploadImageAsset } from "../../lib/imageOptimizer";

export function AdminSettingsPage(): JSX.Element {
  const qrInputRef = useRef<HTMLInputElement | null>(null);
  const { settings, refreshSettings } = useStoreSettings();

  const [whatsappNumber, setWhatsappNumber] = useState(settings.whatsappNumber);
  const [email, setEmail] = useState(settings.email);
  const [bankName, setBankName] = useState(settings.bankName);
  const [bankAccount, setBankAccount] = useState(settings.bankAccount);
  const [bankBeneficiary, setBankBeneficiary] = useState(
    settings.bankBeneficiary
  );
  const [qrCodePath, setQrCodePath] = useState(settings.qrCodePath);
  const [instagram, setInstagram] = useState(
    settings.socialLinks.instagram ?? ""
  );
  const [facebook, setFacebook] = useState(settings.socialLinks.facebook ?? "");
  const [pinterest, setPinterest] = useState(
    settings.socialLinks.pinterest ?? ""
  );
  const [tiktok, setTiktok] = useState(settings.socialLinks.tiktok ?? "");

  const [uploadingQr, setUploadingQr] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    document.title = "Paramètres — Administration CARNET";
  }, []);

  useEffect(() => {
    setWhatsappNumber(settings.whatsappNumber);
    setEmail(settings.email);
    setBankName(settings.bankName);
    setBankAccount(settings.bankAccount);
    setBankBeneficiary(settings.bankBeneficiary);
    setQrCodePath(settings.qrCodePath);
    setInstagram(settings.socialLinks.instagram ?? "");
    setFacebook(settings.socialLinks.facebook ?? "");
    setPinterest(settings.socialLinks.pinterest ?? "");
    setTiktok(settings.socialLinks.tiktok ?? "");
  }, [settings]);

  const handleQrUpload = async (files: FileList | null): Promise<void> => {
    if (!files || files.length === 0) return;
    const file = files[0];
    setUploadingQr(true);
    setFeedback(null);

    try {
      const url = await uploadImageAsset(file, "qrcodes");
      setQrCodePath(url);
      setFeedback({
        type: "success",
        text: "Nouveau QR Code chargé. Cliquez sur « Enregistrer les paramètres » en bas de page pour confirmer.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Impossible de téléverser le QR Code.",
      });
    } finally {
      setUploadingQr(false);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      await updateStoreSettings({
        whatsappNumber: whatsappNumber.trim(),
        email: email.trim(),
        bankName: bankName.trim(),
        bankAccount: bankAccount.trim(),
        bankBeneficiary: bankBeneficiary.trim(),
        qrCodePath,
        socialLinks: {
          instagram: instagram.trim() || undefined,
          facebook: facebook.trim() || undefined,
          pinterest: pinterest.trim() || undefined,
          tiktok: tiktok.trim() || undefined,
        },
      });

      await refreshSettings();

      setFeedback({
        type: "success",
        text: "Vos paramètres de boutique ont été mis à jour avec succès.",
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Erreur lors de la sauvegarde des paramètres.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-noir sm:text-4xl">
          Paramètres de la boutique
        </h1>
        <p className="mt-1 text-sm text-marron/80">
          Ces informations alimentent automatiquement les boutons WhatsApp, le
          pied de page, les fiches produits et la page Paiement.
        </p>
      </div>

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

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-8">
        {/* Contact direct */}
        <section className="space-y-5 rounded-2xl border border-beige bg-white p-6 shadow-card sm:p-8">
          <h2 className="font-serif text-2xl text-noir">Contact direct</h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="whatsappNumber"
                className="block text-xs font-semibold uppercase tracking-[0.12em] text-marron"
              >
                Numéro WhatsApp (format international) *
              </label>
              <input
                id="whatsappNumber"
                type="text"
                required
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="+261340000000"
                className="mt-2 w-full rounded-lg border border-beige bg-creme/30 px-4 py-3 text-sm text-noir focus:border-terracotta focus:bg-white focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-marron/65">
                Exemple Madagascar : +261341234567
              </p>
            </div>

            <div>
              <label
                htmlFor="contactEmail"
                className="block text-xs font-semibold uppercase tracking-[0.12em] text-marron"
              >
                Email de contact *
              </label>
              <input
                id="contactEmail"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="contact@carnet-madagascar.com"
                className="mt-2 w-full rounded-lg border border-beige bg-creme/30 px-4 py-3 text-sm text-noir focus:border-terracotta focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Informations bancaires + QR Code */}
        <section className="space-y-6 rounded-2xl border border-beige bg-white p-6 shadow-card sm:p-8">
          <h2 className="font-serif text-2xl text-noir">
            Paiement bancaire &amp; QR Code
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="bankName"
                className="block text-xs font-semibold uppercase tracking-[0.12em] text-marron"
              >
                Nom de la banque *
              </label>
              <input
                id="bankName"
                type="text"
                required
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="mt-2 w-full rounded-lg border border-beige bg-creme/30 px-4 py-3 text-sm text-noir focus:border-terracotta focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="bankBeneficiary"
                className="block text-xs font-semibold uppercase tracking-[0.12em] text-marron"
              >
                Nom du bénéficiaire *
              </label>
              <input
                id="bankBeneficiary"
                type="text"
                required
                value={bankBeneficiary}
                onChange={(e) => setBankBeneficiary(e.target.value)}
                className="mt-2 w-full rounded-lg border border-beige bg-creme/30 px-4 py-3 text-sm text-noir focus:border-terracotta focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="bankAccount"
                className="block text-xs font-semibold uppercase tracking-[0.12em] text-marron"
              >
                Numéro de compte / RIB / IBAN *
              </label>
              <input
                id="bankAccount"
                type="text"
                required
                value={bankAccount}
                onChange={(e) => setBankAccount(e.target.value)}
                className="mt-2 w-full rounded-lg border border-beige bg-creme/30 px-4 py-3 font-mono text-sm text-noir focus:border-terracotta focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* QR Code */}
          <div className="rounded-xl border border-beige bg-creme/50 p-5">
            <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
              <div className="flex h-36 w-36 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-beige bg-white p-3">
                {qrCodePath ? (
                  <img
                    src={qrCodePath}
                    alt="Aperçu QR Code bancaire"
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <QrCode className="h-10 w-10 text-marron/40" />
                )}
              </div>

              <div className="space-y-3">
                <h3 className="font-serif text-xl text-noir">
                  Image du QR Code bancaire
                </h3>
                <p className="text-xs leading-relaxed text-marron/80">
                  Importez le QR Code fourni par votre banque. Il s&apos;affiche
                  automatiquement en bas de chaque fiche produit et sur la page
                  Paiement.
                </p>

                <input
                  ref={qrInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={(e) => {
                    void handleQrUpload(e.target.files);
                    e.target.value = "";
                  }}
                  className="sr-only"
                />

                <button
                  type="button"
                  disabled={uploadingQr}
                  onClick={() => qrInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-lg border border-marron/30 bg-white px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-noir hover:border-marron disabled:opacity-50"
                >
                  {uploadingQr ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  <span>
                    {uploadingQr
                      ? "Téléversement..."
                      : "Remplacer le QR Code"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Réseaux sociaux */}
        <section className="space-y-5 rounded-2xl border border-beige bg-white p-6 shadow-card sm:p-8">
          <h2 className="font-serif text-2xl text-noir">
            Réseaux sociaux (optionnel)
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="instagram"
                className="block text-xs font-semibold uppercase tracking-[0.12em] text-marron"
              >
                Lien Instagram
              </label>
              <input
                id="instagram"
                type="url"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                placeholder="https://instagram.com/..."
                className="mt-2 w-full rounded-lg border border-beige bg-creme/30 px-4 py-3 text-sm text-noir focus:border-terracotta focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="facebook"
                className="block text-xs font-semibold uppercase tracking-[0.12em] text-marron"
              >
                Lien Facebook
              </label>
              <input
                id="facebook"
                type="url"
                value={facebook}
                onChange={(e) => setFacebook(e.target.value)}
                placeholder="https://facebook.com/..."
                className="mt-2 w-full rounded-lg border border-beige bg-creme/30 px-4 py-3 text-sm text-noir focus:border-terracotta focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="pinterest"
                className="block text-xs font-semibold uppercase tracking-[0.12em] text-marron"
              >
                Lien Pinterest
              </label>
              <input
                id="pinterest"
                type="url"
                value={pinterest}
                onChange={(e) => setPinterest(e.target.value)}
                placeholder="https://pinterest.com/..."
                className="mt-2 w-full rounded-lg border border-beige bg-creme/30 px-4 py-3 text-sm text-noir focus:border-terracotta focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="tiktok"
                className="block text-xs font-semibold uppercase tracking-[0.12em] text-marron"
              >
                Lien TikTok
              </label>
              <input
                id="tiktok"
                type="url"
                value={tiktok}
                onChange={(e) => setTiktok(e.target.value)}
                placeholder="https://tiktok.com/@..."
                className="mt-2 w-full rounded-lg border border-beige bg-creme/30 px-4 py-3 text-sm text-noir focus:border-terracotta focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2.5 rounded-lg bg-terracotta px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white shadow-sm hover:bg-terracotta-dark disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>
              {saving ? "Sauvegarde..." : "Enregistrer les paramètres"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
