import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";

type LeitorQrProps = {
  onLido: (texto: string) => void;
};

const LeitorQr = ({ onLido }: LeitorQrProps) => {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const jaLeuRef = useRef(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    const scanner = new Html5Qrcode("leitor-qr");
    scannerRef.current = scanner;

    scanner
      .start(
        { facingMode: "environment" }, // câmera traseira
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (texto) => {
          if (jaLeuRef.current) return;
          jaLeuRef.current = true;
          onLido(texto);
        },
        () => {}, // ignora quadros sem QR
      )
      .catch((e) => {
        console.error(e);
        setErro(
          "Não foi possível abrir a câmera. Permita o acesso e tente de novo.",
        );
      });

    return () => {
      const s = scannerRef.current;
      if (s?.isScanning) {
        s.stop().then(() => s.clear()).catch(() => {});
      }
    };
  }, [onLido]);

  return (
    <div>
      <div id="leitor-qr" className="overflow-hidden rounded-xl bg-black" />
      {erro && <p className="mt-3 text-center text-sm text-red-600">{erro}</p>}
    </div>
  );
};

export default LeitorQr;