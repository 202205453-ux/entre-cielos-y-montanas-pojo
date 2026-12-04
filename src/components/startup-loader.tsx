"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export function StartupLoader() {
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    let frame = 0;
    function finish() {
      frame = window.requestAnimationFrame(() => setFinished(true));
    }

    if (document.readyState === "complete") finish();
    else window.addEventListener("load", finish, { once: true });

    return () => {
      window.removeEventListener("load", finish);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className={`startup-loader${finished ? " startup-loader-done" : ""}`} aria-hidden={finished}>
      <div className="startup-content" role="status">
        <div className="startup-emblem" aria-hidden="true">
          <Image className="startup-logo" src="/icon.svg" alt="" width={96} height={96} loading="eager" />
        </div>
        <span className="startup-brand">Entre Cielos <em>y Montañas</em><small>Pojo</small></span>
        <span className="startup-status">Cargando el periódico…</span>
        <div className="loader-track" aria-hidden="true"><span /></div>
      </div>
    </div>
  );
}
