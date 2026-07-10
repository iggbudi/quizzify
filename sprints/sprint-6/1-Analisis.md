# Sprint 6 — Analisis Export & Share

**Date**: 2026-07-10  
**User Persona**: Rizky (mahasiswa)  
**Status**: ✅ Complete

---

## Temuan

| # | Fitur | Pendekatan | Dependencies |
|---|-------|------------|--------------|
| 1 | Download PDF | Client-side (html2pdf.js) | npm package |
| 2 | Share WhatsApp | URL scheme (wa.me) | Tidak ada |

---

## PDF Generation

### Rekomendasi: Client-side (html2pdf.js)

| Option | Server Load | Quality | Dependencies |
|--------|-------------|---------|--------------|
| html2pdf.js (Recommended) | Zero | Good | npm |
| jsPDF + html2canvas | Zero | Good | npm |
| barryvdh/laravel-dompdf | High | Consistent | composer |

**Alasan memilih client-side**:
- Zero server load (shared hosting friendly)
- Instant generation
- Data sudah di client memory
- Tidak perlu PHP extension tambahan

### Content PDF
- Rangkuman (semua poin)
- Soal kuis (pertanyaan + opsi)
- Jawaban benar + penjelasan

---

## WhatsApp Share

### URL Scheme
```
https://wa.me/?text=[encoded-text]
```

### Content Share
- Rangkuman (3-5 poin)
- CTA: "Buat kuismu sendiri di quizify.socai.my.id"
- Truncate jika terlalu panjang

---

## Dependencies

```json
// package.json
{
  "html2pdf.js": "^0.10.2"
}
```

---

## Risiko

| Risk | Mitigation |
|------|------------|
| PDF quality varies by browser | Tambah "Print" button sebagai fallback |
| Bundle size +300KB | Lazy load html2pdf.js on click |
| WhatsApp URL too long | Truncate text, fokus rangkuman |

---

## Open Questions

1. PDF content: Include jawaban user atau hanya soal + answer key?
2. Share content: Rangkuman saja atau include soal?
3. Perlu "Print" button sebagai alternatif?

**Decision**:
- PDF: Include soal + answer key (tanpa jawaban user)
- Share: Rangkuman + CTA link
- Print: Ya, sebagai fallback
