import "./style.css";
import { GeistSans } from "geist/font/sans";
export const metadata = { title: "FacturaLens AI · Gestión empresarial" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className={GeistSans.className}>{children}</body>
    </html>
  );
}
import "./extras.css";
import "./hogar.css";
