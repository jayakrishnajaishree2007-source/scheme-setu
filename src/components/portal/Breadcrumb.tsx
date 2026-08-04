import Link from "next/link";
import { Fragment } from "react";

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav className="nsp-breadcrumb" aria-label="Breadcrumb">
      {items.map((it, i) => (
        <Fragment key={i}>
          {i > 0 && <span className="sep">›</span>}
          {it.href ? (
            <Link href={it.href}>{it.label}</Link>
          ) : (
            <span className="current">{it.label}</span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}
