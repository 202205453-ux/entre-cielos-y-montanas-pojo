import Image from "next/image";
import Link from "next/link";
import { SITE_NAME } from "@/lib/edition";

export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link className="wordmark" href={href} aria-label={SITE_NAME}>
      <Image className="wordmark-umss" src="/images/umss-full.png" alt="" width={55} height={72} />
      <span className="wordmark-divider" aria-hidden="true" />
      <span className="wordmark-name" aria-hidden="true"><strong>LA SANSI</strong><em>en Pocona</em><small>COMUNICACIÓN SOCIAL · UMSS</small></span>
      <Image className="wordmark-career" src="/images/comunicacion-social.png" alt="" width={48} height={48} />
    </Link>
  );
}
