import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { CategoryDTO } from "../../types";

interface CategoryCardProps {
  category: CategoryDTO;
  coverImage: string;
}

export function CategoryCard({
  category,
  coverImage,
}: CategoryCardProps): JSX.Element {
  return (
    <Link
      to={`/catalogue?categorie=${encodeURIComponent(category.slug)}`}
      className="group relative flex min-h-[360px] flex-col justify-end overflow-hidden bg-marron p-8 shadow-editorial sm:min-h-[420px] sm:p-10"
    >
      <div className="absolute inset-0">
        <img
          src={coverImage}
          alt={`Collection ${category.name} — CARNET`}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-noir/85 via-noir/35 to-transparent" />
      </div>

      <div className="relative z-10">
        {typeof category.productCount === "number" && (
          <span className="inline-block text-[11px] uppercase tracking-[0.22em] text-beige/90">
            {category.productCount}{" "}
            {category.productCount > 1 ? "créations" : "création"}
          </span>
        )}

        <h3 className="mt-2 font-serif text-3xl text-creme sm:text-4xl">
          {category.name}
        </h3>

        {category.description && (
          <p className="mt-3 max-w-md text-sm leading-relaxed text-beige/85">
            {category.description}
          </p>
        )}

        <span className="mt-6 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-creme">
          <span className="border-b border-creme/60 pb-0.5 transition-colors group-hover:border-terracotta-light">
            Explorer la collection
          </span>
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
        </span>
      </div>
    </Link>
  );
}
