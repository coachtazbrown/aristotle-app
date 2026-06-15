import "./globals.css";

export const metadata = {
  title: "The Aristotle Build",
  description: "The machine you sell, and the business you run. Six AI employees plus the operator console.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
