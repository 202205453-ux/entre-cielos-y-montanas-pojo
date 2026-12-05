import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Brand } from "./brand";

const editionAuthors = [
  "Equipo editorial de La Sansi",
  "Comunicación Social · UMSS",
  "Cobertura especial de Pocona",
];

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-content">
        <div><Brand /><p>Periódico digital conmemorativo de Pocona, Cochabamba.</p></div>
        <section className="footer-credits" aria-labelledby="footer-authors"><h2 id="footer-authors">Créditos de la edición</h2><ul>{editionAuthors.map((author) => <li key={author}>{author}</li>)}</ul></section>
        <nav aria-label="Enlaces del periódico"><Link href="/edicion">La edición <ArrowUpRight size={14} /></Link><Link href="/guardadas">Guardadas <ArrowUpRight size={14} /></Link><Link href="/cuenta">Mi cuenta <ArrowUpRight size={14} /></Link><Link href="/admin">Panel editorial <ArrowUpRight size={14} /></Link></nav>
      </div>
      <div className="container footer-line"><span>Pocona, Cochabamba · Noviembre de 2026</span><a className="footer-umss" href="https://www.umss.edu.bo/" aria-label="Universidad Mayor de San Simón"><Image src="/images/umss-full.png" alt="" width={16} height={24} /><span>UMSS</span></a></div>
    </footer>
  );
}
