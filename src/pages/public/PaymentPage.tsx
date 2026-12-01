import { useEffect } from "react";
import { QRCodeDisplay } from "../../components/public/QRCodeDisplay";
import { WhatsAppButton } from "../../components/public/WhatsAppButton";
import { useStoreSettings } from "../../context/StoreContext";

export function PaymentPage(): JSX.Element {
  const { settings } = useStoreSettings();

  useEffect(() => {
    document.title = "Modalités de paiement — CARNET Art & Peinture";
  }, []);

  return (
    <div className="bg-creme pb-24 pt-12 sm:pt-16">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-12">
        <div className="max-w-3xl">
          <span className="text-xs font-semibold uppercase tracking-[0.24em] text-terracotta">
            Acquisition sereine &amp; transparente
          </span>
          <h1 className="mt-3 font-serif text-4xl text-noir sm:text-5xl">
            Informations de paiement
          </h1>
          <p className="mt-4 text-base leading-relaxed text-marron/85">
            Pour préserver un accompagnement sur mesure autour de chaque pièce
            artisanale, CARNET fonctionne par contact direct et virement
            bancaire sécurisé.
          </p>
        </div>

        {/* Étapes simples */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="border border-beige bg-white p-6">
            <span className="font-serif text-3xl text-terracotta">01.</span>
            <h2 className="mt-2 font-serif text-xl text-noir">
              Choisissez votre création
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-marron/80">
              Cliquez sur la photo de la pièce souhaitée pour consulter son
              tarif, puis contactez-nous sur WhatsApp pour confirmer sa
              disponibilité et les modalités de livraison.
            </p>
          </div>

          <div className="border border-beige bg-white p-6">
            <span className="font-serif text-3xl text-terracotta">02.</span>
            <h2 className="mt-2 font-serif text-xl text-noir">
              Réglez par virement ou QR Code
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-marron/80">
              Effectuez le virement vers le compte officiel CARNET en scannant
              le QR Code bancaire ou en copiant le RIB ci-dessous.
            </p>
          </div>

          <div className="border border-beige bg-white p-6">
            <span className="font-serif text-3xl text-terracotta">03.</span>
            <h2 className="mt-2 font-serif text-xl text-noir">
              Préparation &amp; envoi soigné
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-marron/80">
              Transmettez votre justificatif de virement sur WhatsApp. Votre
              pièce est emballée avec le plus grand soin et expédiée.
            </p>
          </div>
        </div>

        {/* Bloc QR Code + coordonnées */}
        <div className="mt-12">
          <QRCodeDisplay
            qrCodePath={settings.qrCodePath}
            bankName={settings.bankName}
            bankAccount={settings.bankAccount}
            bankBeneficiary={settings.bankBeneficiary}
          />
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-6 border border-beige bg-beige/40 p-8 sm:flex-row">
          <div>
            <h3 className="font-serif text-2xl text-noir">
              Une question avant votre règlement ?
            </h3>
            <p className="mt-1 text-sm text-marron/80">
              Notre équipe vous accompagne étape par étape sur WhatsApp.
            </p>
          </div>
          <WhatsAppButton
            whatsappNumber={settings.whatsappNumber}
            label="Contacter CARNET sur WhatsApp"
          />
        </div>
      </div>
    </div>
  );
}
