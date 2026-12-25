import type { ReactNode } from "react";
import BackgroundImage from "../atoms/BackgroundImage";
import LoadingSpinner from "../atoms/LoadingSpinner";
import Link from "next/link";

interface BreadcrumbItem {
  label: string;
  link: string;
}

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
  loading?: boolean;
  /** Botón o dato propio de la página, debajo del subtítulo. */
  children?: ReactNode;
}

/**
 * El alto es un mínimo y crece con el texto, y el espacio de arriba es el que
 * ocupa el menú fijo (131 px en computadora, 116 en celular). Antes el alto
 * era fijo y el título centrado se metía debajo del menú: en las guías, que
 * tienen títulos largos, desaparecía el primer renglón (2026-12-24).
 */
export default function PageHeader({ title, subtitle, breadcrumbs, loading, children }: PageHeaderProps) {
  // Un título largo, como el de una guía, va en letra más chica
  const tamano =
    title.length > 45
      ? "text-2xl sm:text-3xl lg:text-4xl xl:text-5xl"
      : "text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl";

  return (
    <header className="relative flex min-h-[50vh] w-full flex-col overflow-hidden border-b-2 border-secondary pb-8 pt-32 sm:min-h-[55vh] lg:min-h-[60vh] lg:border-b-4 lg:pb-10 lg:pt-40">
      {/* Fondo hero */}
      <BackgroundImage
        src="/images/fondo-hero.webp"
        alt="Fondo header"
        overlayOpacity={0.4}
        priority
      />

      {/* Contenido centrado en lo que queda debajo del menú */}
      <div className="relative z-10 flex flex-1 items-center justify-center">
        {loading ? (
          <LoadingSpinner size="large" />
        ) : (
          <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
            <h1 className={`mb-3 text-balance font-bold leading-tight text-white [overflow-wrap:anywhere] sm:mb-4 ${tamano}`}>
              {title}
            </h1>
            {subtitle && (
              <p className="mx-auto max-w-2xl px-2 text-base text-white/90 sm:text-lg lg:text-xl">
                {subtitle}
              </p>
            )}

            {children}

            {/* Migas. Sin descarga anticipada: competía con lo que se está viendo */}
            {breadcrumbs && breadcrumbs.length > 0 && (
              <nav aria-label="Breadcrumb" className="mt-4 flex justify-center sm:mt-6">
                <ol className="inline-flex flex-wrap items-center justify-center gap-x-1 rounded-md bg-black/30 px-2.5 py-1.5 text-[10px] backdrop-blur-sm sm:px-3 sm:py-2 sm:text-xs lg:text-sm">
                  {breadcrumbs.map((item, index) => (
                    <li key={`${item.link}-${index}`} className="flex items-center">
                      {index > 0 && <span className="mx-1 text-white/60 sm:mx-2">/</span>}
                      {index === breadcrumbs.length - 1 ? (
                        <span className="font-medium text-white/80">{item.label}</span>
                      ) : (
                        <Link
                          prefetch={false}
                          href={item.link}
                          className="font-medium text-white/90 transition-colors duration-200 hover:text-secondary"
                        >
                          {item.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ol>
              </nav>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
