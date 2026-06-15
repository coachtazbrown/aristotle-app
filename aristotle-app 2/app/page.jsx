import Link from "next/link";

const C = {
  navy: "#0B1E3B",
  panel: "#102E57",
  navy2: "#0E2A50",
  line: "rgba(150,185,230,0.18)",
  copper: "#C68B59",
  ice: "#E8EEF7",
  mut: "#9DB2CF",
};

function Card({ href, eyebrow, title, body, cta }) {
  return (
    <Link href={href} style={{ textDecoration: "none" }}>
      <div
        style={{
          background: C.panel,
          border: "1px solid " + C.line,
          borderRadius: 12,
          padding: 22,
          height: "100%",
          boxShadow: "0 14px 30px rgba(0,0,0,.35)",
        }}
      >
        <div style={{ fontFamily: "monospace", textTransform: "uppercase", fontSize: 12, letterSpacing: 2, color: C.copper }}>
          {eyebrow}
        </div>
        <div style={{ fontFamily: "monospace", fontSize: 22, color: C.ice, marginTop: 8 }}>{title}</div>
        <div style={{ fontSize: 14, color: C.mut, marginTop: 8, lineHeight: 1.5 }}>{body}</div>
        <div style={{ fontFamily: "monospace", fontSize: 12, color: C.copper, marginTop: 16, letterSpacing: 1 }}>
          {cta} &rarr;
        </div>
      </div>
    </Link>
  );
}

export default function Home() {
  return (
    <main
      style={{
        minHeight: "100vh",
        background: C.navy,
        color: C.ice,
        backgroundImage:
          "linear-gradient(" + C.line + " 1px, transparent 1px), linear-gradient(90deg, " + C.line + " 1px, transparent 1px)",
        backgroundSize: "26px 26px",
      }}
    >
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "64px 20px" }}>
        <div style={{ fontFamily: "monospace", textTransform: "uppercase", fontSize: 12, letterSpacing: 2, color: C.copper }}>
          The Aristotle Build
        </div>
        <h1 style={{ fontFamily: "monospace", fontSize: 34, letterSpacing: 1, color: C.ice, marginTop: 8, lineHeight: 1.1 }}>
          THE MACHINE, AND THE BUSINESS
        </h1>
        <p style={{ fontSize: 15, color: C.mut, marginTop: 12, maxWidth: 620, lineHeight: 1.6 }}>
          Two working pieces. The system is the product you install for a client. The console is the
          business you run around it. Both call Claude through a server route, so your API key stays
          on the server and never touches the browser.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 18, marginTop: 32 }}>
          <Card
            href="/system"
            eyebrow="Build one"
            title="The Aristotle System"
            body="Six AI employees in one machine. Seal the leaks first, turn ads on last. Each employee actually runs."
            cta="Open the system"
          />
          <Card
            href="/operator"
            eyebrow="Build two"
            title="The Operator's Console"
            body="Pricing builder, lead economics, acquisition SOP, a live pitch writer, and the exit math."
            cta="Open the console"
          />
        </div>

        <div
          style={{
            fontFamily: "monospace",
            fontSize: 12,
            color: C.mut,
            letterSpacing: 1,
            marginTop: 48,
            paddingTop: 20,
            borderTop: "1px solid " + C.line,
            textAlign: "center",
          }}
        >
          MASTER THE BLUEPRINT. LEARN THE SALES. BUILD THE ASSET.
        </div>
      </div>
    </main>
  );
}
