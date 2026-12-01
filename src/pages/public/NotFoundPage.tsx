import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export function NotFoundPage(): JSX.Element {
  return (
    <div className="flex min-h-[65vh] flex-col items-center justify-center bg-creme px-6 py-20 text-center">
      <span className="text-xs font-semibold uppercase tracking-[0.24em] text-terracotta">
        Erreur 404
      </span>
      <h1 className="mt-4 font-serif text-4xl text-noir sm:text-5xl">
        Cette page ou création est introuvable
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-marron/80 sm:text-base">
        La pièce que vous recherchez n&apos;est peut-être plus au catalogue ou
        le lien a changé.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link
          to="/catalogue"
          className="inline-flex items-center gap-2 bg-terracotta px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-terracotta-dark"
        >
          <span>Explorer le catalogue</span>
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-2 border border-marron/30 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-marron transition-colors hover:border-marron hover:text-noir"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Retour à l&apos;accueil</span>
        </Link>
      </div>
    </div>
  );
}
