# Audio sources — Little Lanterns

The game has **no AI voices and no browser text-to-speech** (decided 17 Dec 2026).
The only audio is real Qur'an recitation, played on the "How to pray (salah)" lesson.

| File | Surah | Length | Reciter |
|---|---|---|---|
| `site/audio/quran/001.mp3` | Al-Fatihah (1) | 0:41 | Sheikh Saad Al-Ghamdi |
| `site/audio/quran/112.mp3` | Al-Ikhlas (112) | 0:16 | Sheikh Saad Al-Ghamdi |

**Where they came from:** Internet Archive item **Quran-MP3-Ghamdi** ("Quran Recitation
by Saad Al-Ghamdi") — https://archive.org/details/Quran-MP3-Ghamdi — uploaded 1 Apr 2008,
marked by its uploader with the Creative Commons **public-domain** licence
(`http://creativecommons.org/licenses/publicdomain/`).

**What was changed:** nothing in the audio. The files are the archive's own `001.mp3` and
`112.mp3` (40 kbps mono), copied without re-encoding; only the old ID3 tags (which named a
third-party website) were stripped. Each surah plays whole — it was not cut into ayahs,
so nothing can be mislabelled.

**Caveat:** an archive.org licence label is set by whoever uploaded the item, not checked
by the archive. If anyone ever raises a rights question about this recording, swap the two
files for another reciter's (same file names) and update this note.

**Adding another surah:** drop `site/audio/quran/<nnn>.mp3` in, add it to `SURAH` in
`play.html` (name, Arabic name, seconds), and put a `@quran:<nnn>` line in the lesson text.
