# ADR-07: Abstraksi Dual-Provider `AiClient` (`Ollama` Lokal Default vs `Gemini` Cloud `768d`) (`DD-07`)

- **ID ADR:** `ADR-07` (merujuk `DD-07`)
- **Status:** `Accepted`
- **Tanggal:** `2026-12-25` *(berlaku mulai rilis `v1.1.0`)*
- **Kebutuhan Terkait:** `BAT-05`, `FR-SET-06`, `FR-PRIV-03`, `NFR-PRV-01`, `NFR-PRV-06`, `NFR-NET-05`
- **Perancangan Terkait:** [architecture.md](../../design/architecture.md), [deployment-design.md](../../design/deployment-design.md)

## Konteks
Ollama lokal menjamin `0` pengiriman data PDF ke pihak ketiga pada perangkat lokal (`ASM-04`: `qwen2.5:3b` dan `nomic-embed-text:latest` `768d`), namun menyulitkan *hosting* *cloud* 24/7 karena keterbatasan VRAM GPU.

## Masalah
Bagaimana mendukung penerapan sistem *cloud* 24/7 memakai Gemini API tanpa merusak bawaan lokal Ollama, tanpa mengganti skema tabel PostgreSQL `vector(768)`, dan tanpa membengkakkan dependensi *runtime* Python.

## Keputusan
1. Memperkenalkan antarmuka `AiClient` (`typing.Protocol` di `api/clients/ai_client.py`) dengan *factory* `create_ai_client()` berdasarkan `AI_PROVIDER` (`ollama` bawaan vs `gemini` *cloud*).
2. `OllamaClient` dan `GeminiClient` keduanya memakai **`urllib.request` pustaka standar Python** tanpa paket SDK baru. `GeminiClient` meminta `outputDimensionality = 768` ke `gemini-embedding-001` dan melakukan **L2-normalisasi** vektor sehingga skema `extensions.vector(768)` tetap utuh.
3. Mode *cloud* menyediakan transparansi antarmuka (`LlmLimits`) serta modal persetujuan (`CloudAiConsentDialog`). Timestamp tersimpan dalam preferensi profil yang dapat ditulis pengguna. Penegakan server ditunda ke tahap berikutnya, lihat [AUD-03](../../audit/AUD-03-follow-up.md).

## Alternatif yang Dipertimbangkan
- **Mengikat keras SDK Ollama saja atau mengubah kolom `pgvector` ke 3072 dimensi:** Ditolak karena memutus dukungan *cloud* 24/7 atau merusak kompatibilitas tabel vektor lokal `768d`.

## Konsekuensi
- **Positif:** Perpindahan mode hanya melalui `.env` dan skema basis data `vector(768)` tetap stabil.
- **Negatif:** Vektor 768d Ollama dan Gemini tidak berada pada ruang kosinus yang sama, sehingga mengharuskan mekanisme penjagaan `embed_provider`/`embed_model` (`ADR-10`).
