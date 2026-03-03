import Link from "next/link";

const links = [
  { href: "/", label: "Dashboard" },
  { href: "/routes", label: "Rutas" },
  { href: "/strategy", label: "Estrategias" },
];

export function Nav() {
  return (
    <nav className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto flex max-w-5xl items-center gap-8 px-4 py-3">
        <Link href="/" className="text-lg font-bold tracking-tight">
          Vuelos MEX→MAD
        </Link>
        <div className="flex gap-4">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
