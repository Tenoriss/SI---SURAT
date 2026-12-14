/**
 * Loading global: skeleton tampil seketika saat navigasi diklik
 * (dan membuat Next mem-prefetch shell rute dinamis sebelum klik).
 */
export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Memuat halaman" className="view-muncul">
      {/* Hero skeleton */}
      <div className="skel" style={{ height: 152, borderRadius: 24, marginBottom: 20 }} />

      {/* Kartu statistik skeleton */}
      <div className="cards">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="card" style={{ gap: 14 }}>
            <div
              className="skel"
              style={{ width: 46, height: 46, borderRadius: 14, flex: "none" }}
            />
            <div style={{ flex: 1, display: "grid", gap: 8 }}>
              <div className="skel" style={{ height: 11, width: "65%" }} />
              <div className="skel" style={{ height: 22, width: "45%" }} />
            </div>
          </div>
        ))}
      </div>

      {/* Panel konten skeleton */}
      <div className="grid2">
        <div className="panel">
          <div className="skel" style={{ height: 16, width: "38%", marginBottom: 18 }} />
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{ display: "flex", gap: 12, alignItems: "center", padding: "9px 0" }}>
              <div className="skel" style={{ width: 30, height: 30, borderRadius: "50%", flex: "none" }} />
              <div className="skel" style={{ height: 13, width: `${70 - i * 6}%` }} />
            </div>
          ))}
        </div>
        <div className="panel">
          <div className="skel" style={{ height: 16, width: "52%", marginBottom: 18 }} />
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{ display: "flex", gap: 12, alignItems: "center", padding: "9px 0" }}>
              <div className="skel" style={{ width: 10, height: 10, borderRadius: "50%", flex: "none" }} />
              <div className="skel" style={{ height: 13, width: `${78 - i * 8}%` }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
