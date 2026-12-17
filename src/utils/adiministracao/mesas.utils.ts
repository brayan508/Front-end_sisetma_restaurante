export type Mesa = {
  id: number;
  numero: number;
  token: string;
};

export const PAGE_SIZE = 5;

// Endereço que o QR abre quando o cliente escaneia.
const origemQrConfigurada = import.meta.env.VITE_PUBLIC_APP_URL?.trim().replace(/\/+$/, "");

export function urlDaMesa(mesa: Mesa) {
  const hostLocal = ["localhost", "127.0.0.1"].includes(window.location.hostname);
  const origemPublica = origemQrConfigurada || (hostLocal
    ? `${window.location.protocol}//192.168.1.2:5173`
    : window.location.origin);

  return `${origemPublica}/cardapio/mesa/${encodeURIComponent(mesa.token)}`;
}

// HTML da página de impressão do QR
export function htmlImpressaoQr(numero: number, imagem: string) {
  return `
  <html>
    <head>
      <title>Mesa ${numero}</title>
      <style>
        body { font-family: sans-serif; text-align: center; margin: 40px; }
        h1 { font-size: 36px; margin-bottom: 8px; }
        p { color: #555; margin-top: 0; }
        img { width: 320px; height: 320px; }
      </style>
    </head>
    <body>
      <h1>Mesa ${numero}</h1>
      <p>Escaneie para ver o cardápio</p>
      <img id="qr" src="${imagem}" />
      <script>
        const img = document.getElementById("qr");
        const imprimir = () => { window.print(); window.close(); };
        if (img.complete) imprimir();
        else img.onload = imprimir;
      <\/script>
    </body>
  </html>
`;
}
