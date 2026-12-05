"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export function StartupLoader() {
  const [finished, setFinished] = useState(false);
  useEffect(() => {
    let frame = 0;
    function finish() { frame = window.requestAnimationFrame(() => setFinished(true)); }
    if (document.readyState === "complete") finish();
    else window.addEventListener("load", finish, { once: true });
    return () => { window.removeEventListener("load", finish); window.cancelAnimationFrame(frame); };
  }, []);

  return (
    <div className={`startup-loader${finished ? " startup-loader-done" : ""}`} aria-hidden={finished}>
      <div className="startup-content" role="status">
        <div className="startup-emblem" aria-hidden="true"><Image className="startup-logo" src="/images/comunicacion-social.png" alt="" width={100} height={100} loading="eager" /></div>
        <span className="startup-brand">LA SANSI <em>en Pocona</em><small>Comunicación Social · UMSS</small></span>
        <span className="startup-status">Cargando la edición conmemorativa…</span>
        <div className="loader-track" aria-hidden="true"><span /></div>
      </div>
    </div>
  );
}
