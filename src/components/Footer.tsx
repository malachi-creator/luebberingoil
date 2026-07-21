import Link from "next/link";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div>
          <div className="footer-brand">Luebbering Oil Co.</div>
          <p style={{ marginTop: "0.65rem", maxWidth: "36ch" }}>
            Family-owned fuel, lubricants, and race fuels serving Mid-Missouri
            since 1973.
          </p>
        </div>
        <div className="footer-col">
          <h4>Explore</h4>
          <ul>
            <li>
              <Link href="/products">Gasoline, Diesel &amp; Lubricants</Link>
            </li>
            <li>
              <Link href="/race-fuels">Sunoco Race Fuels</Link>
            </li>
            <li>
              <Link href="/stores">Convenience Stores</Link>
            </li>
            <li>
              <Link href="/about">Our Story</Link>
            </li>
            <li>
              <Link href="/credit">Credit Application</Link>
            </li>
          </ul>
        </div>
        <div className="footer-col">
          <h4>Visit</h4>
          <ul>
            <li>11449 US Highway 63 S</li>
            <li>Hartsburg, MO 65039</li>
            <li>
              <a href="tel:+15736353238">(573) 635-3238</a>
            </li>
            <li>Mon–Fri 7:30am–4:00pm</li>
          </ul>
        </div>
      </div>
      <div className="wrap footer-bottom">
        <span>© {new Date().getFullYear()} Luebbering Oil Company, Inc.</span>
        <span>Commercial &amp; residential fuel delivery</span>
      </div>
    </footer>
  );
}
