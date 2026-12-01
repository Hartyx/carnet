import { MessageCircle } from "lucide-react";
import {
  buildGeneralWhatsAppMessage,
  buildProductWhatsAppMessage,
  buildWhatsAppUrl,
} from "../../lib/whatsapp";

interface WhatsAppButtonProps {
  whatsappNumber: string;
  productName?: string;
  productPrice?: string;
  label?: string;
  fullWidth?: boolean;
}

export function WhatsAppButton({
  whatsappNumber,
  productName,
  productPrice,
  label,
  fullWidth = false,
}: WhatsAppButtonProps): JSX.Element {
  const message = productName
    ? buildProductWhatsAppMessage(productName, productPrice)
    : buildGeneralWhatsAppMessage();

  const href = buildWhatsAppUrl(whatsappNumber, message);
  const buttonLabel =
    label ??
    (productName
      ? "Commander cette création sur WhatsApp"
      : "Nous contacter sur WhatsApp");

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-3 bg-terracotta px-7 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-all duration-300 hover:bg-terracotta-dark ${
        fullWidth ? "w-full" : ""
      }`}
    >
      <MessageCircle className="h-4 w-4 shrink-0" />
      <span>{buttonLabel}</span>
    </a>
  );
}
