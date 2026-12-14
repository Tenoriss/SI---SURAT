"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import Modal from "@/components/Modal";
import PreviewSuratModal from "@/components/PreviewSuratModal";
import { Ikon } from "@/components/AppShell";
import { useToast } from "@/components/Toast";
import { BadgePersetujuan, EmptyState, Spinner } from "@/components/ui";
import { formatTanggal, LABEL_STATUS_PERSETUJUAN } from "@/lib/format";
import type { Permohonan, Surat } from "@/lib/types";

interface Props {
  permohonan: Permohonan[];
  surat: Surat[];
  /** permohonanId dari query ?buat= (langsung buka modal buat konsep) */
  buatDari?: string;
}

const URUTAN: Record<string, number> = {
  REVISI: 0,
  DRAFT: 1,
  MENUNGGU_KEPSEK: 2,
  DISETUJUI: 3,
};

export default function KonsepManager({ permohonan, surat, buatDari }: Props) {
  const router = useRouter();
  const { tambah } = useToast();

  const [bukaBuat, setBukaBuat] = useState<boolean>(!!buatDari);
  const [pilihPermohonan, setPilihPermohonan] = useState(buatDari ?? "");
  const [proses, setProses] = useState(false);
  const [errorBuat, setErrorBuat] = useState<string | null>(null);

  const [editor, setEditor] = useState<{ surat: Surat; isi: string } | null>(null);
  const [isiBaru, setIsiBaru] = useState("");
  const [errorEditor, setErrorEditor] = useState<string | null>(null);

  const [hapus, setHapus] = useState<Surat | null>(null);
  const [kirim, setKirim] = useState<Surat | null>(null);
  const [pratinjau, setPratinjau] = useState<Surat | null>(null);

  // Kandidat: permohonan DIPROSES_TU tanpa konsep
  const kandidat = useMemo(() => {
    const ada = new Set(surat.map((s) => s.permohonanId));
    return permohonan.filter(
      (p) => p.status === "DIPROSES_TU" && !ada.has(p.id)
    );
  }, [permohonan, surat]);

  const terurut = useMemo(
    () =>
      [...surat].sort(
        (a, b) =>
          (URUTAN[a.statusPersetujuan] ?? 9) - (URUTAN[b.statusPersetujuan] ?? 9) ||
          b.createdAt.localeCompare(a.createdAt)
      ),
    [surat]
  );

  async function buatKonsep() {
    if (proses) return;
    setErrorBuat(null);
    if (!pilihPermohonan) {
      setErrorBuat("Pilih permohonan terlebih dahulu.");
      return;
    }
    setProses(true);
    try {
      const res = await fetch("/api/surat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ permohonanId: pilihPermohonan }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorBuat(data.error ?? "Gagal membuat konsep.");
        return;
      }
      tambah("Konsep surat dibuat dari template jenis surat.", "sukses");
      setBukaBuat(false);
      setPilihPermohonan("");
      setEditor({ surat: data.surat, isi: data.surat.isiSurat });
      setIsiBaru(data.surat.isiSurat);
      router.refresh();
    } catch {
      setErrorBuat("Tidak dapat terhubung ke server.");
    } finally {
      setProses(false);
    }
  }

  function bukaEdit(s: Surat) {
    setEditor({ surat: s, isi: s.isiSurat });
    setIsiBaru(s.isiSurat);
    setErrorEditor(null);
  }

  async function kirimKeKepsek(s: Surat, isi: string) {
    if (proses) return;
    setErrorEditor(null);
    if (!isi.trim()) {
      setErrorEditor("Isi surat tidak boleh kosong.");
      return;
    }
    setProses(true);
    try {
      const res = await fetch(`/api/surat/${s.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isiSurat: isi, aksi: "kirim" }),
      });
      const data = await res.json();
      if (!res.ok) {
        tambah(data.error ?? "Gagal mengirim konsep.", "error");
        return;
      }
      tambah("Konsep dikirim ke Kepala Sekolah.", "sukses");
      setEditor(null);
      setKirim(null);
      router.refresh();
    } catch {
      tambah("Tidak dapat terhubung ke server.", "error");
    } finally {
      setProses(false);
    }
  }

  async function simpanDraf() {
    if (!editor || proses) return;
    setErrorEditor(null);
    if (!isiBaru.trim()) {
      setErrorEditor("Isi surat tidak boleh kosong.");
      return;
    }
    setProses(true);
    try {
      const res = await fetch(`/api/surat/${editor.surat.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isiSurat: isiBaru, aksi: "simpan" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorEditor(data.error ?? "Gagal menyimpan konsep.");
        return;
      }
      tambah("Konsep disimpan sebagai draf.", "sukses");
      setEditor(null);
      router.refresh();
    } catch {
      setErrorEditor("Tidak dapat terhubung ke server.");
    } finally {
      setProses(false);
    }
  }

  async function hapusKonsep() {
    if (!hapus || proses) return;
    setProses(true);
    try {
      const res = await fetch(`/api/surat/${hapus.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        tambah(data.error ?? "Gagal menghapus konsep.", "error");
        setHapus(null);
        return;
      }
      tambah("Konsep draf dihapus.", "sukses");
      setHapus(null);
      router.refresh();
    } catch {
      tambah("Tidak dapat terhubung ke server.", "error");
    } finally {
      setProses(false);
    }
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2 text-xs">
          {(["REVISI", "DRAFT", "MENUNGGU_KEPSEK", "DISETUJUI"] as const).map(
            (s) => (
              <span
                key={s}
                className="rounded-full border border-slate-200 bg-white px-3 py-1 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                {LABEL_STATUS_PERSETUJUAN[s]}:{" "}
                <strong>{surat.filter((x) => x.statusPersetujuan === s).length}</strong>
              </span>
            )
          )}
        </div>
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            setBukaBuat(true);
            setErrorBuat(null);
            if (kandidat.length === 1 && !pilihPermohonan) {
              setPilihPermohonan(kandidat[0].id);
            }
          }}
          disabled={kandidat.length === 0}
          title={
            kandidat.length === 0
              ? "Tidak ada permohonan terverifikasi tanpa konsep"
              : undefined
          }
        >
          <Ikon nama="tambah" size={16} /> Buat Konsep Baru
        </button>
      </div>

      {terurut.length === 0 ? (
        <EmptyState
          judul="Belum ada konsep surat"
          pesan="Verifikasi permohonan masuk terlebih dahulu, lalu buat konsep surat dari menu Permohonan Masuk."
        />
      ) : (
        <div className="space-y-3">
          {terurut.map((s) => {
            const p = s.permohonan;
            return (
              <div key={s.id} className="card p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                        {p?.jenisSurat?.namaJenis ?? "Konsep Surat"}
                      </h3>
                      <BadgePersetujuan status={s.statusPersetujuan} />
                    </div>
                    <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
                      {p?.perihal} — {p?.user?.namaLengkap} (
                      {p?.user?.nomorIdentitas ?? "—"})
                    </p>
                    <p className="mt-1 font-mono text-xs text-slate-500">
                      {s.nomorSurat ?? "Belum bernomor"} · dibuat{" "}
                      {formatTanggal(s.createdAt)}
                    </p>
                    {s.statusPersetujuan === "REVISI" && s.catatanRevisi ? (
                      <p className="mt-2 rounded-md border border-orange-200 bg-orange-50 px-3 py-2 text-xs text-orange-800 dark:border-orange-900 dark:bg-orange-950 dark:text-orange-200">
                        <strong>Catatan revisi Kepsek:</strong> {s.catatanRevisi}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      className="btn-secondary !px-2.5 !py-1.5 !text-xs"
                      onClick={() => setPratinjau(s)}
                    >
                      <Ikon nama="mata" size={14} /> Pratinjau
                    </button>
                    {["DRAFT", "REVISI"].includes(s.statusPersetujuan) ? (
                      <>
                        <button
                          type="button"
                          className="btn-secondary !px-2.5 !py-1.5 !text-xs"
                          onClick={() => bukaEdit(s)}
                        >
                          <Ikon nama="pensil" size={14} /> Edit
                        </button>
                        <button
                          type="button"
                          className="btn-primary !px-2.5 !py-1.5 !text-xs"
                          onClick={() => setKirim(s)}
                        >
                          Kirim ke Kepsek
                        </button>
                      </>
                    ) : null}
                    {s.statusPersetujuan === "DRAFT" ? (
                      <button
                        type="button"
                        className="btn-danger !px-2.5 !py-1.5 !text-xs"
                        onClick={() => setHapus(s)}
                      >
                        Hapus
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal buat konsep */}
      <Modal
        open={bukaBuat}
        onClose={() => setBukaBuat(false)}
        title="Buat Konsep Surat"
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Pilih permohonan yang sudah diverifikasi. Isi konsep akan otomatis
          diisi dari template jenis surat terkait.
        </p>
        <select
          className="input mt-3"
          value={pilihPermohonan}
          onChange={(e) => setPilihPermohonan(e.target.value)}
          disabled={proses}
        >
          <option value="">— Pilih permohonan —</option>
          {kandidat.map((p) => (
            <option key={p.id} value={p.id}>
              {p.perihal} — {p.user?.namaLengkap} ({p.jenisSurat?.namaJenis})
            </option>
          ))}
        </select>
        {kandidat.length === 0 ? (
          <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
            Tidak ada permohonan Diproses TU yang belum memiliki konsep.
          </p>
        ) : null}
        {errorBuat ? (
          <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
            {errorBuat}
          </p>
        ) : null}
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setBukaBuat(false)}
            disabled={proses}
          >
            Batal
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={buatKonsep}
            disabled={proses}
          >
            {proses ? <Spinner kecil /> : "Buat Konsep"}
          </button>
        </div>
      </Modal>

      {/* Modal editor isi surat */}
      <Modal
        open={!!editor}
        onClose={() => setEditor(null)}
        title={
          editor?.surat.statusPersetujuan === "REVISI"
            ? "Perbaiki Konsep (Revisi Kepsek)"
            : "Edit Konsep Surat"
        }
        lebar="xl"
      >
        {editor ? (
          <div className="space-y-3">
            <div className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              <p>
                <strong>{editor.surat.permohonan?.jenisSurat?.namaJenis}</strong>{" "}
                — {editor.surat.permohonan?.perihal}
              </p>
              <p>
                Pemohon: {editor.surat.permohonan?.user?.namaLengkap} (
                {editor.surat.permohonan?.user?.nomorIdentitas ?? "—"})
              </p>
            </div>
            {editor.surat.statusPersetujuan === "REVISI" &&
            editor.surat.catatanRevisi ? (
              <div className="rounded-lg border border-orange-200 bg-orange-50 px-3 py-2 text-sm text-orange-800 dark:border-orange-900 dark:bg-orange-950 dark:text-orange-200">
                <strong>Catatan revisi Kepsek:</strong>{" "}
                {editor.surat.catatanRevisi}
              </div>
            ) : null}
            <textarea
              className="input min-h-[380px] font-mono text-[13px] leading-relaxed"
              value={isiBaru}
              onChange={(e) => setIsiBaru(e.target.value)}
              disabled={proses}
              spellCheck={false}
            />
            {errorEditor ? (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
                {errorEditor}
              </p>
            ) : null}
            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setEditor(null)}
                disabled={proses}
              >
                Batal
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={simpanDraf}
                disabled={proses}
              >
                {proses ? <Spinner kecil /> : "Simpan Draf"}
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => editor && kirimKeKepsek(editor.surat, isiBaru)}
                disabled={proses}
              >
                <Ikon nama="centang" size={16} /> Kirim ke Kepsek
              </button>
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Modal konfirmasi kirim (dari kartu) */}
      <Modal
        open={!!kirim}
        onClose={() => setKirim(null)}
        title="Kirim ke Kepala Sekolah?"
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Konsep <strong>{kirim?.permohonan?.jenisSurat?.namaJenis}</strong>{" "}
          akan dikirim ke Kepala Sekolah untuk disetujui atau direvisi.
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setKirim(null)}
            disabled={proses}
          >
            Batal
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={() => kirim && kirimKeKepsek(kirim, kirim.isiSurat)}
            disabled={proses}
          >
            {proses ? <Spinner kecil /> : "Kirim"}
          </button>
        </div>
      </Modal>

      {/* Modal hapus draf */}
      <Modal
        open={!!hapus}
        onClose={() => setHapus(null)}
        title="Hapus Konsep Draf?"
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Konsep <strong>{hapus?.permohonan?.jenisSurat?.namaJenis}</strong>{" "}
          berstatus draf akan dihapus permanen.
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setHapus(null)}
            disabled={proses}
          >
            Batal
          </button>
          <button
            type="button"
            className="btn-danger"
            onClick={hapusKonsep}
            disabled={proses}
          >
            {proses ? <Spinner kecil /> : "Ya, Hapus"}
          </button>
        </div>
      </Modal>

      {/* Pratinjau */}
      {pratinjau ? (
        <PreviewSuratModal
          open={!!pratinjau}
          onClose={() => setPratinjau(null)}
          nomorSurat={pratinjau.nomorSurat}
          isiSurat={pratinjau.isiSurat}
          judul={pratinjau.permohonan?.jenisSurat?.namaJenis ?? "Konsep Surat"}
          tanggalDisetujui={pratinjau.tanggalDisetujui}
          fileSalinanDigital={pratinjau.fileSalinanDigital}
        />
      ) : null}
    </>
  );
}
