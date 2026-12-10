import React, { useMemo, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, FileText, Film, Headphones, Image as ImageIcon } from 'lucide-react';
import manuscriptRaw from '../manuscript.txt?raw';
import part1Raw from '../YouTube/Audiobooks/parts/The Life of Adolf Hitler Audiobook-part 1.txt?raw';
import part2Raw from '../YouTube/Audiobooks/parts/The Life of Adolf Hitler Audiobook-part 2.txt?raw';
import part3Raw from '../YouTube/Audiobooks/parts/The Life of Adolf Hitler Audiobook-part 3.txt?raw';
import part4Raw from '../YouTube/Audiobooks/parts/The Life of Adolf Hitler Audiobook-part 4.txt?raw';
import metadataRaw from '../YouTube/YouTube metadata.txt?raw';
import workflowRaw from '../.github/workflows/audiobook-video-text-overlay.yml?raw';

interface ChapterItem {
  id: string;
  partLabel: string;
  chapterNumber: string;
  title: string;
  wordCount: number;
  paragraphs: string[];
}

interface PartOverview {
  partNumber: number;
  title: string;
  coverSrc: string;
  scriptPath: string;
  coverPath: string;
  spokenWords: number;
  estimatedMinutes: number;
  previewText: string;
}

const MARKETING_COVER = '/src/assets/images/marketing_cover_1796908171266.jpg';

const PART_COVERS = [
  '/src/assets/images/audiobook_part_1_1796908171663.jpg',
  '/src/assets/images/audiobook_part_2_1796908173949.jpg',
  '/src/assets/images/audiobook_part_3_1796908175097.jpg',
  '/src/assets/images/audiobook_part_4_1796908175808.jpg',
];

function countWords(text: string): number {
  const cleaned = text.replace(/\[PAUSE\s+[0-9.]+\]/g, ' ').trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

function parseChapters(raw: string): ChapterItem[] {
  const blocks = raw.split(/\n\n+/).map((b) => b.trim()).filter(Boolean);
  const chapters: ChapterItem[] = [];
  let currentPart = 'Part I: The Borderland and the Boyhood (1889–1907)';
  let currentChapter: ChapterItem | null = null;

  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (/^PART [IVX]+$/.test(b)) {
      const next = blocks[i + 1] && blocks[i + 1] !== '---' ? blocks[i + 1] : '';
      currentPart = next ? `${b}: ${next}` : b;
      if (next) i++;
      continue;
    }
    if (/^CHAPTER [A-Z]+$/.test(b)) {
      if (currentChapter) {
        currentChapter.wordCount = countWords(currentChapter.paragraphs.join(' '));
        chapters.push(currentChapter);
      }
      const title = blocks[i + 1] && blocks[i + 1] !== '---' ? blocks[i + 1] : 'Untitled';
      if (blocks[i + 1] && blocks[i + 1] !== '---') i++;
      currentChapter = {
        id: `ch-${chapters.length + 1}`,
        partLabel: currentPart,
        chapterNumber: b,
        title,
        wordCount: 0,
        paragraphs: [],
      };
      continue;
    }
    if (b === '---' || b === 'THE LIFE OF ADOLF HITLER' || b === 'Expanded Edition' || b === 'By Walusimbi Leon' || b === 'THE END') {
      continue;
    }
    if (/^End of Chapter /.test(b)) {
      continue;
    }
    if (currentChapter) {
      currentChapter.paragraphs.push(b);
    }
  }

  if (currentChapter) {
    currentChapter.wordCount = countWords(currentChapter.paragraphs.join(' '));
    chapters.push(currentChapter);
  }

  return chapters;
}

export default function App() {
  const chapters = useMemo(() => parseChapters(manuscriptRaw), []);
  const totalWords = useMemo(() => countWords(manuscriptRaw), []);

  const audiobookParts: PartOverview[] = useMemo(() => {
    const rawParts = [part1Raw, part2Raw, part3Raw, part4Raw];
    return rawParts.map((txt, idx) => {
      const words = countWords(txt);
      // At speed 0.85 (~132 wpm spoken), estimate audio minutes
      const mins = Math.round(words / 132);
      const previewLines = txt
        .split('\n\n')
        .filter((line) => line.trim() && !line.startsWith('[PAUSE'))
        .slice(0, 6)
        .join('\n\n');
      return {
        partNumber: idx + 1,
        title: `The Life of Adolf Hitler Audiobook-part ${idx + 1}`,
        coverSrc: PART_COVERS[idx],
        scriptPath: `YouTube/Audiobooks/parts/The Life of Adolf Hitler Audiobook-part ${idx + 1}.txt`,
        coverPath: `YouTube/Audiobooks/Photos/The Life of Adolf Hitler Audiobook-part ${idx + 1}.jpg`,
        spokenWords: words,
        estimatedMinutes: mins,
        previewText: previewLines,
      };
    });
  }, []);

  const [selectedChapterIdx, setSelectedChapterIdx] = useState(0);
  const [activeArtifactTab, setActiveArtifactTab] = useState<'metadata' | 'workflow'>('metadata');
  const [selectedPartPreview, setSelectedPartPreview] = useState(0);

  const activeChapter = chapters[selectedChapterIdx] ?? chapters[0];

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#FBF9F5] text-[#1C1917]">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-[#FBF9F5]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-4">
          <a
            href="#top"
            className="font-display text-lg font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0"
          >
            The Life of Adolf Hitler
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm text-stone-600">
            <button
              type="button"
              onClick={() => scrollToSection('covers')}
              className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Covers
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('audiobook-parts')}
              className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Audiobook Parts
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('reader')}
              className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Manuscript
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('production')}
              className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Production
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => scrollToSection('reader')}
              className="px-4 py-2 text-sm font-medium bg-[#1C1917] text-[#FBF9F5] hover:bg-[#78350F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Read Manuscript
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-[1200px] px-6 py-12 space-y-20">
        {/* Hero Editorial Exhibition Section */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch border-b border-stone-200 pb-14">
          <div className="lg:col-span-7 flex flex-col justify-between space-y-8">
            <div className="space-y-5">
              <p className="text-xs uppercase tracking-[0.18em] text-stone-500">
                Historical Biography · Expanded Edition · By Walusimbi Leon
              </p>
              <h1 className="font-display text-4xl lg:text-5xl font-semibold leading-[1.12] tracking-tight text-[#1C1917] text-balance">
                The Life of Adolf Hitler
              </h1>
              <p className="text-lg leading-relaxed text-stone-700 max-w-2xl">
                Expanded from the border town of Braunau am Inn to the ruins of Berlin across five historical parts and seventeen chapters—assembled into a complete print manuscript and a four-part Kokoro TTS audiobook production pipeline.
              </p>
            </div>

            {/* Operational & Catalog Strip */}
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t border-stone-200">
              <div>
                <dt className="text-xs uppercase tracking-widest text-stone-500">Total Words</dt>
                <dd className="mt-1 text-2xl font-display font-semibold font-mono-tabular text-[#1C1917]">
                  {totalWords.toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-widest text-stone-500">Structure</dt>
                <dd className="mt-1 text-2xl font-display font-semibold font-mono-tabular text-[#1C1917]">
                  5 Parts · {chapters.length} Ch.
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-widest text-stone-500">Kokoro Voice</dt>
                <dd className="mt-1 text-2xl font-display font-semibold font-mono-tabular text-[#1C1917]">
                  af_heart
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-widest text-stone-500">Encode Spec</dt>
                <dd className="mt-1 text-2xl font-display font-semibold font-mono-tabular text-[#1C1917]">
                  0.85× · 128k
                </dd>
              </div>
            </dl>
          </div>

          <div id="covers" className="lg:col-span-5 flex flex-col items-center lg:items-end">
            <figure className="w-full max-w-[360px] border border-stone-200 bg-[#EBE6DF]/50 p-4">
              <div className="aspect-[3/4] w-full overflow-hidden bg-stone-900">
                <img
                  src={MARKETING_COVER}
                  alt="Marketing cover for The Life of Adolf Hitler by Walusimbi Leon"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="mt-3 text-xs italic text-stone-600 flex items-center justify-between gap-2">
                <span>Fig. 1 — Marketing Cover</span>
                <span className="font-mono-tabular not-italic text-stone-500">Marketing cover.jpg</span>
              </figcaption>
            </figure>
          </div>
        </section>

        {/* Audiobook Parts & Static Video Covers */}
        <section id="audiobook-parts" className="space-y-8 border-b border-stone-200 pb-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.18em] text-stone-500">
                YouTube Audiobook Splits · Balanced Word Distribution
              </p>
              <h2 className="font-display text-3xl font-semibold text-[#1C1917]">
                Four-Part Audio &amp; Static Cover Suite
              </h2>
            </div>
            <p className="text-sm text-stone-600 max-w-md">
              Each script in <span className="font-mono-tabular text-xs">YouTube/Audiobooks/parts/</span> strips non-spoken symbols and preserves balanced pauses for Kokoro TTS.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {audiobookParts.map((part, idx) => {
              const isSelected = selectedPartPreview === idx;
              return (
                <article
                  key={part.partNumber}
                  className={`border transition-colors bg-[#F7F4EE] ${
                    isSelected ? 'border-[#78350F]' : 'border-stone-200'
                  }`}
                >
                  <div className="aspect-video w-full overflow-hidden bg-stone-900 border-b border-stone-200">
                    <img
                      src={part.coverSrc}
                      alt={part.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-6 space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs text-stone-500 font-mono-tabular">
                          Part {part.partNumber} · {part.spokenWords.toLocaleString()} spoken words · ~{part.estimatedMinutes} mins at 0.85×
                        </p>
                        <h3 className="mt-1 font-display text-xl font-semibold text-[#1C1917]">
                          {part.title}
                        </h3>
                      </div>
                    </div>

                    <dl className="space-y-1 text-xs text-stone-600 border-t border-stone-200 pt-3">
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-stone-500 shrink-0">TTS Script</dt>
                        <dd className="font-mono-tabular truncate text-right">{part.scriptPath}</dd>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-stone-500 shrink-0">Cover Art</dt>
                        <dd className="font-mono-tabular truncate text-right">{part.coverPath}</dd>
                      </div>
                    </dl>

                    <button
                      type="button"
                      onClick={() => setSelectedPartPreview(idx)}
                      className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#78350F] text-[#FBF9F5]'
                          : 'border border-stone-300 text-[#1C1917] hover:bg-stone-200/60'
                      }`}
                    >
                      <Headphones className="w-3.5 h-3.5" />
                      {isSelected ? 'Inspecting Cleaned Script' : 'Inspect Cleaned TTS Script'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* TTS Cleaned Script Inspector */}
          <div className="border border-stone-200 bg-[#F7F4EE] p-6 space-y-3">
            <div className="flex items-center justify-between gap-4 border-b border-stone-200 pb-3">
              <div className="flex items-center gap-2 text-sm font-medium text-[#1C1917]">
                <ImageIcon className="w-4 h-4 text-[#78350F]" />
                <span>Opening Lines — {audiobookParts[selectedPartPreview].title}</span>
              </div>
              <span className="text-xs font-mono-tabular text-stone-500">
                Cleaned for Kokoro af_heart (no ====, ---, or markdown symbols)
              </span>
            </div>
            <pre className="whitespace-pre-wrap text-sm leading-relaxed text-stone-700 font-serif max-h-64 overflow-y-auto">
              {audiobookParts[selectedPartPreview].previewText}
            </pre>
          </div>
        </section>

        {/* Manuscript Reader */}
        <section id="reader" className="space-y-8 border-b border-stone-200 pb-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.18em] text-stone-500">
                Complete Expanded Manuscript · manuscript.txt
              </p>
              <h2 className="font-display text-3xl font-semibold text-[#1C1917]">
                Chapter Index &amp; Reading Room
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={selectedChapterIdx === 0}
                onClick={() => setSelectedChapterIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-stone-300 text-[#1C1917] disabled:opacity-40 hover:bg-stone-200/60 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Previous
              </button>
              <button
                type="button"
                disabled={selectedChapterIdx === chapters.length - 1}
                onClick={() => setSelectedChapterIdx((i) => Math.min(chapters.length - 1, i + 1))}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-stone-300 text-[#1C1917] disabled:opacity-40 hover:bg-stone-200/60 transition-colors cursor-pointer"
              >
                Next
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Chapter Sidebar */}
            <aside className="lg:col-span-4 border border-stone-200 bg-[#F7F4EE] divide-y divide-stone-200 max-h-[680px] overflow-y-auto">
              {chapters.map((ch, idx) => {
                const active = idx === selectedChapterIdx;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setSelectedChapterIdx(idx)}
                    className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                      active ? 'bg-[#1C1917] text-[#FBF9F5]' : 'hover:bg-[#EBE6DF]/60 text-[#1C1917]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className={active ? 'text-stone-300' : 'text-stone-500'}>
                        {ch.chapterNumber}
                      </span>
                      <span className={`font-mono-tabular ${active ? 'text-stone-300' : 'text-stone-500'}`}>
                        {ch.wordCount.toLocaleString()} w
                      </span>
                    </div>
                    <p className="mt-1 font-display text-base font-medium leading-snug">
                      {ch.title}
                    </p>
                  </button>
                );
              })}
            </aside>

            {/* Active Chapter Prose Column */}
            <article className="lg:col-span-8 border border-stone-200 bg-white px-8 py-10">
              {activeChapter && (
                <div className="mx-auto max-w-[68ch] space-y-6">
                  <header className="space-y-2 border-b border-stone-200 pb-6">
                    <p className="text-xs uppercase tracking-[0.16em] text-stone-500">
                      {activeChapter.partLabel} · {activeChapter.wordCount.toLocaleString()} words
                    </p>
                    <h3 className="font-display text-3xl font-semibold text-[#1C1917]">
                      {activeChapter.chapterNumber}: {activeChapter.title}
                    </h3>
                  </header>

                  <div className="space-y-5 text-[17px] leading-[1.8] text-stone-800">
                    {activeChapter.paragraphs.map((para, pIdx) => (
                      <p
                        key={pIdx}
                        className={
                          pIdx === 0
                            ? 'first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-display first-letter:text-5xl first-letter:font-bold first-letter:leading-none first-letter:text-[#78350F]'
                            : ''
                        }
                      >
                        {para}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </article>
          </div>
        </section>

        {/* GitHub Workflow & YouTube Metadata */}
        <section id="production" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.18em] text-stone-500">
                Automation &amp; Publishing Artifacts
              </p>
              <h2 className="font-display text-3xl font-semibold text-[#1C1917]">
                YouTube Metadata &amp; GitHub Actions Pipeline
              </h2>
            </div>

            <div className="inline-flex border border-stone-300 bg-[#F7F4EE] p-1">
              <button
                type="button"
                onClick={() => setActiveArtifactTab('metadata')}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeArtifactTab === 'metadata'
                    ? 'bg-[#1C1917] text-[#FBF9F5]'
                    : 'text-stone-700 hover:text-[#1C1917]'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                YouTube metadata.txt
              </button>
              <button
                type="button"
                onClick={() => setActiveArtifactTab('workflow')}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeArtifactTab === 'workflow'
                    ? 'bg-[#1C1917] text-[#FBF9F5]'
                    : 'text-stone-700 hover:text-[#1C1917]'
                }`}
              >
                <Film className="w-3.5 h-3.5" />
                audiobook-video-text-overlay.yml
              </button>
            </div>
          </div>

          <div className="border border-stone-200 bg-[#F7F4EE] p-6">
            <div className="flex items-center justify-between gap-4 border-b border-stone-200 pb-3 mb-4 text-xs text-stone-600">
              <span className="font-mono-tabular">
                {activeArtifactTab === 'metadata'
                  ? 'YouTube/YouTube metadata.txt'
                  : '.github/workflows/audiobook-video-text-overlay.yml'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[#78350F]" />
                Ready for GitHub Release &amp; YouTube Upload
              </span>
            </div>
            <pre className="font-mono-tabular text-xs leading-relaxed text-stone-800 whitespace-pre-wrap max-h-[460px] overflow-y-auto">
              {activeArtifactTab === 'metadata' ? metadataRaw : workflowRaw}
            </pre>
          </div>
        </section>
      </main>

      <footer className="border-t border-stone-200 py-8 mt-12">
        <div className="mx-auto max-w-[1200px] px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <span>The Life of Adolf Hitler (Expanded Edition) — Walusimbi Leon</span>
          <span className="font-mono-tabular">
            manuscript.txt · YouTube/Audiobooks/parts · Kokoro af_heart (0.85×, 128k)
          </span>
        </div>
      </footer>
    </div>
  );
}
