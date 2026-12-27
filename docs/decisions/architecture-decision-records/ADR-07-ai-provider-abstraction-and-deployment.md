# ADR-07: Abstraksi Dual-Provider `AiClient` (`Ollama` Lokal Default vs `Gemini` Cloud `768d`) (`DD-07`)

- **ADR ID:** `ADR-07` (merujuk `DD-07`)
- **Status:** `Accepted`
- **Date:** `2026-12-25` *(berlaku mulai rilis `v1.1.0`)*
- **Related Requirements:** `BAT-05`, `FR-SET-06`, `FR-PRIV-03`, `NFR-PRV-01`, `NFR-PRV-06`, `NFR-NET-05`
- **Related Design:** [architecture.md](../../design/architecture.md), [deployment-design.md](../../design/deployment-design.md)

## Context
Ollama lokal menjamin `0` pengiriman data PDF ke pihak ketiga pada perangkat lokal (`ASM-04`: `qwen2.5:3b` + `nomic-embed-text:latest` `768d`), namun menyulitkan hosting cloud 24/7 karena keterbatasan VRAM GPU.

## Problem
Bagaimana mendukung deployment cloud 24/7 memakai Gemini API tanpa merusak default lokal Ollama, tanpa mengganti skema tabel PostgreSQL `vector(768)`, dan tanpa membengkakkan dependensi runtime Python.

## Decision
1. Memperkenalkan interface `AiClient` (`typing.Protocol` di `api/clients/ai_client.py`) dengan factory `create_ai_client()` berdasarkan `AI_PROVIDER` (`ollama` default vs `gemini` cloud).
2. `OllamaClient` dan `GeminiClient` keduanya memakai **`urllib.request` standard library Python** tanpa paket SDK baru. `GeminiClient` meminta `outputDimensionality = 768` ke `gemini-embedding-001` dan melakukan **L2-normalisasi** vektor sehingga skema `extensions.vector(768)` tetap utuh.
3. Mode cloud mengharuskan transparansi UI (`LlmLimits`) serta modal persetujuan eksplisit pengguna (`CloudAiConsentDialog`, tersimpan di `preferensi.persetujuanCloudAiPada`).

## Alternatives Considered
- **Menghardcode SDK Ollama saja atau mengubah kolom `pgvector` ke 3072 dimensi:** Ditolak karena memutus dukungan cloud 24/7 atau merusak kompatibilitas tabel vektor lokal `768d`.

## Consequences
- **Positif:** Perpindahan mode hanya lewat `.env` dan skema DB `vector(768)` tetap stabil.
- **Negatif:** Vektor 768d Ollama dan Gemini tidak berada pada ruang kosinus yang sama, sehingga mengharuskan mekanisme penjagaan `embed_provider`/`embed_model` (`ADR-10`).
