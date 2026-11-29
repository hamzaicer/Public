import { Link } from "react-router-dom";
import type { ReactNode } from "react";

interface SectionProps {
  title: string;
  linkTo?: string;
  linkLabel?: string;
  children: ReactNode;
}

export function Section({
  title,
  linkTo,
  linkLabel = "Tümü",
  children,
}: SectionProps) {
  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <h2 className="section-title">{title}</h2>
          {linkTo && (
            <Link className="section-link" to={linkTo}>
              {linkLabel} →
            </Link>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}
