import Image from "next/image";
import Link from "next/link";
import type { Category } from "@/lib/types";

export type ArchivePost = {
  slug: string;
  title: string;
  description: string;
  date: string;
  category: Category;
  coverImage?: string;
};

const categoryLabels: Record<Category, string> = {
  viajes: "Viajes",
  libros: "Libros",
  arte: "Arte",
  historia: "Historia",
  peliculas: "Películas",
  reflexiones: "Reflexiones",
};

function postImage(post: ArchivePost) {
  return post.coverImage || "/images/Villefranche-sur-mer/vsco_073026 (3).jpg";
}

function formatDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("es-UY", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// Evita que una palabra de una o dos letras quede sola al final de un renglón
// y mantiene en un mismo renglón un paréntesis corto: "Por qué leemos / (o por qué deberíamos)".
function keepShortWordsTogether(text: string) {
  return text
    .replace(/\([^)]{1,24}\)/g, (group) => group.replace(/ /g, " "))
    .replace(/(^|[\s(¿¡])(\p{L}{1,2}) /gu, "$1$2 ");
}

function Meta({ post, size }: { post: ArchivePost; size: "featured" | "card" }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
      <span className={`font-article italic leading-[1.125rem] text-blue ${size === "featured" ? "text-[0.9375rem]" : "text-sm"}`}>
        {categoryLabels[post.category] ?? post.category}
      </span>
      <time className="text-[0.6875rem] font-semibold uppercase leading-[0.875rem] tracking-[0.13em] text-black/60" dateTime={post.date}>
        {formatDate(post.date)}
      </time>
    </div>
  );
}

// Todas las portadas comparten el mismo formato 3:4: las verticales se ven casi enteras y ninguna se agranda más que las demás.
function Cover({ post, sizes, eager = false }: { post: ArchivePost; sizes: string; eager?: boolean }) {
  return (
    <div className="relative aspect-[3/4] w-full overflow-hidden">
      <Image
        src={postImage(post)}
        alt=""
        fill
        sizes={sizes}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        className="museum-image object-cover transition-transform duration-300 ease-out group-hover:scale-[1.015] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
    </div>
  );
}

export default function WrittenArchive({ posts }: { posts: ArchivePost[] }) {
  const [featured, ...rest] = posts;

  if (!featured) return null;

  return (
    <section aria-label="Archivo de escritos">
      {/* El enlace del título se estira sobre toda la tarjeta: cualquier parte abre el escrito. */}
      <article className="group relative grid gap-y-8 md:grid-cols-3 md:items-end md:gap-x-9">
        <div className="max-w-sm md:max-w-none">
          <Cover post={featured} sizes="(max-width: 767px) min(24rem, 100vw), 24vw" eager />
        </div>
        <div className="md:col-span-2">
          <h2 className="max-w-[41.25rem] text-balance text-[clamp(2.4rem,4.45vw,4rem)] font-bold leading-[0.98] tracking-[-0.04em] text-blue">
            <Link href={`/escritos/${featured.slug}`} className="decoration-1 underline-offset-[0.12em] after:absolute after:inset-0 group-hover:underline">
              {keepShortWordsTogether(featured.title)}
            </Link>
          </h2>
          <div className="mt-5.5">
            <Meta post={featured} size="featured" />
          </div>
          <p className="font-article mt-5.5 max-w-[35rem] text-xl leading-8 text-black/72">{featured.description}</p>
          <span aria-hidden="true" className="mt-7.5 inline-block border-b border-blue pb-2.5 text-xs font-bold uppercase leading-none tracking-[0.14em] text-blue">
            Leer escrito
          </span>
        </div>
      </article>

      {rest.length > 0 && (
        <ul className="mt-20 grid gap-y-16 sm:grid-cols-2 sm:gap-x-9 md:grid-cols-3 lg:mt-28 lg:gap-y-20">
          {rest.map((post) => (
            <li key={post.slug}>
              <article className="group relative">
                <Cover post={post} sizes="(max-width: 639px) 100vw, (max-width: 767px) 45vw, 24vw" />
                <h3 className="mt-5 text-balance text-2xl font-bold leading-[1.125] tracking-[-0.025em] text-blue">
                  <Link href={`/escritos/${post.slug}`} className="decoration-1 underline-offset-[0.14em] after:absolute after:inset-0 group-hover:underline">
                    {keepShortWordsTogether(post.title)}
                  </Link>
                </h3>
                <div className="mt-2.5">
                  <Meta post={post} size="card" />
                </div>
                <p className="font-article mt-3.5 line-clamp-2 text-base leading-[1.625rem] text-black/72">{post.description}</p>
              </article>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
