import { useState } from "react";
import { Check, Copy, Landmark, QrCode, ShieldCheck } from "lucide-react";

interface QRCodeDisplayProps {
  qrCodePath: string;
  bankName: string;
  bankAccount: string;
  bankBeneficiary: string;
  productPrice?: string;
}

export function QRCodeDisplay({
  qrCodePath,
  bankName,
  bankAccount,
  bankBeneficiary,
  productPrice,
}: QRCodeDisplayProps): JSX.Element {
  const [copiedField, setCopiedField] = useState<"account" | "beneficiary" | null>(
    null
  );

  const handleCopy = async (
    value: string,
    field: "account" | "beneficiary"
  ): Promise<void> => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2200);
    } catch {
      // Presse-papiers indisponible
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 bg-white p-6 shadow-editorial sm:p-10 lg:grid-cols-12 lg:gap-12">
      {/* QR Code */}
      <div className="flex flex-col items-center justify-center border-b border-beige pb-8 lg:col-span-5 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-10">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
          <QrCode className="h-4 w-4" />
          <span>QR Code Bancaire</span>
        </div>

        <div className="mt-5 flex aspect-square w-64 max-w-full items-center justify-center overflow-hidden rounded-xl border border-beige bg-creme p-4 shadow-sm sm:w-72">
          {qrCodePath ? (
            <img
              src={qrCodePath}
              alt={`QR Code bancaire ${bankBeneficiary}`}
              className="h-full w-full object-contain"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-center text-sm text-marron/70">
              <QrCode className="mb-2 h-10 w-10 text-marron/40" />
              <span>QR Code disponible sur simple demande WhatsApp</span>
            </div>
          )}
        </div>

        <p className="mt-4 text-center text-xs leading-relaxed text-marron/75">
          Scannez depuis votre application bancaire mobile pour obtenir les
          coordonnées du compte CARNET.
        </p>
      </div>

      {/* Coordonnées bancaires */}
      <div className="flex flex-col justify-center lg:col-span-7">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-marron/70">
          <Landmark className="h-4 w-4 text-terracotta" />
          <span>Coordonnées officielles de virement</span>
        </div>

        <h3 className="mt-3 font-serif text-3xl text-noir">
          Règlement par virement bancaire
        </h3>

        {productPrice && productPrice.trim() && (
          <div className="mt-4 inline-flex items-baseline gap-2 rounded-lg border border-beige bg-creme/70 px-4 py-2.5">
            <span className="text-xs uppercase tracking-[0.14em] text-marron/75">
              Tarif de la pièce :
            </span>
            <span className="font-serif text-2xl font-semibold text-terracotta">
              {productPrice}
            </span>
          </div>
        )}

        <dl className="mt-6 divide-y divide-beige border-y border-beige">
          <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4">
            <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-marron/70">
              Établissement bancaire
            </dt>
            <dd className="mt-1 font-medium text-noir sm:col-span-2 sm:mt-0">
              {bankName}
            </dd>
          </div>

          <div className="py-4 sm:grid sm:grid-cols-3 sm:items-center sm:gap-4">
            <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-marron/70">
              Bénéficiaire
            </dt>
            <dd className="mt-1 flex items-center justify-between gap-3 font-medium text-noir sm:col-span-2 sm:mt-0">
              <span>{bankBeneficiary}</span>
              <button
                type="button"
                onClick={() => void handleCopy(bankBeneficiary, "beneficiary")}
                className="inline-flex shrink-0 items-center gap-1.5 rounded border border-beige px-2.5 py-1 text-xs text-marron transition-colors hover:border-marron hover:bg-creme"
              >
                {copiedField === "beneficiary" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-700" />
                    <span>Copié</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copier</span>
                  </>
                )}
              </button>
            </dd>
          </div>

          <div className="py-4 sm:grid sm:grid-cols-3 sm:items-center sm:gap-4">
            <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-marron/70">
              Numéro de compte / RIB
            </dt>
            <dd className="mt-1 flex items-center justify-between gap-3 font-mono text-sm font-medium text-noir sm:col-span-2 sm:mt-0">
              <span className="break-all">{bankAccount}</span>
              <button
                type="button"
                onClick={() => void handleCopy(bankAccount, "account")}
                className="inline-flex shrink-0 items-center gap-1.5 rounded border border-beige px-2.5 py-1 font-sans text-xs text-marron transition-colors hover:border-marron hover:bg-creme"
              >
                {copiedField === "account" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-700" />
                    <span>Copié</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copier</span>
                  </>
                )}
              </button>
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex items-start gap-3 rounded-lg bg-creme p-4 text-xs leading-relaxed text-marron">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
          <p>
            Aucun débit automatique n&apos;est effectué sur ce site. Confirmez
            toujours la disponibilité de votre pièce avec notre équipe sur
            WhatsApp et transmettez votre preuve de virement pour finaliser
            l&apos;expédition.
          </p>
        </div>
      </div>
    </div>
  );
}
