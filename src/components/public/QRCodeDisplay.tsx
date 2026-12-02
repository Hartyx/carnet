import { QrCode, ShieldCheck } from "lucide-react";

interface QRCodeDisplayProps {
  qrCodePath: string;
  productPrice?: string;
}

export function QRCodeDisplay({
  qrCodePath,
  productPrice,
}: QRCodeDisplayProps): JSX.Element {
  return (
    <div className="grid grid-cols-1 gap-8 bg-white p-6 shadow-editorial sm:p-10 lg:grid-cols-12 lg:gap-12">
      {/* QR Code */}
      <div className="flex flex-col items-center justify-center lg:col-span-5">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
          <QrCode className="h-4 w-4" />
          <span>QR Code de paiement</span>
        </div>

        <div className="mt-5 flex aspect-square w-64 max-w-full items-center justify-center overflow-hidden rounded-xl border border-beige bg-creme p-4 shadow-sm sm:w-72">
          {qrCodePath ? (
            <img
              src={qrCodePath}
              alt="QR Code de paiement CARNET"
              className="h-full w-full object-contain"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-center text-sm text-marron/70">
              <QrCode className="mb-2 h-10 w-10 text-marron/40" />
              <span>QR Code disponible sur simple demande WhatsApp</span>
            </div>
          )}
        </div>
      </div>

      {/* Instructions */}
      <div className="flex flex-col justify-center lg:col-span-7">
        <h3 className="font-serif text-3xl text-noir">
          Règlement par QR Code
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-marron/85">
          Scannez le QR Code depuis votre application bancaire mobile : toutes
          les informations du compte CARNET y sont déjà incluses.
        </p>

        {productPrice && productPrice.trim() && (
          <div className="mt-4 inline-flex items-baseline gap-2 self-start rounded-lg border border-beige bg-creme/70 px-4 py-2.5">
            <span className="text-xs uppercase tracking-[0.14em] text-marron/75">
              Montant à régler :
            </span>
            <span className="font-serif text-2xl font-semibold text-terracotta">
              {productPrice}
            </span>
          </div>
        )}

        <div className="mt-6 flex items-start gap-3 rounded-lg bg-creme p-4 text-xs leading-relaxed text-marron">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
          <p>
            Aucun débit automatique n&apos;est effectué sur ce site. Confirmez
            toujours la disponibilité de votre pièce avec notre équipe sur
            WhatsApp et transmettez votre preuve de paiement pour finaliser
            l&apos;expédition.
          </p>
        </div>
      </div>
    </div>
  );
}
