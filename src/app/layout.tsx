import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ngô Duy — Fullstack Developer Portfolio",
  description:
    "Portfolio của Ngô Duy — Fullstack Developer. Khám phá dự án, tech stack, kinh nghiệm và quy trình xây dựng sản phẩm qua mô hình bãi container 3D tương tác.",
};

const guardScript = `
(function(){
  var d=document.documentElement;
  d.classList.add('js');
  setTimeout(function(){d.classList.add('ready');},2500);
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Manrope:wght@400;500;600;700;800&display=swap"
        />
        <script dangerouslySetInnerHTML={{ __html: guardScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
