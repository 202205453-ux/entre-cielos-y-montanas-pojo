import Image from "next/image";
import Link from "next/link";
import { SITE_NAME } from "@/lib/edition";

export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link className="wordmark" href={href} aria-label={SITE_NAME}>
      <Image className="wordmark-symbol" src="/icon.svg" alt="" width={47} height={47} />
      <span className="wordmark-name" aria-hidden="true"><strong>Entre Cielos</strong><em>y Montañas</em><small>POJO</small></span>
    </Link>
  );
}
