// Service worker: tutto in cache, così il sito funziona anche senza connessione.
const CACHE = 'cubo-bendato-v21'; // cambia il numero a ogni aggiornamento, così i telefoni scaricano la versione nuova
const FILES = [
  './', 'index.html', 'styles.css', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png',
  'src/main.js', 'src/core/cube.js', 'src/core/speffz.js', 'src/core/scramble.js', 'src/core/op.js', 'src/core/progress.js', 'src/core/repetition.js', 'src/core/memory.js', 'src/core/nextStep.js', 'src/core/letterFill.js', 'src/core/guided.js', 'src/core/views.js', 'src/core/trialStore.js', 'src/core/walkthrough.js', 'src/core/doUndo.js', 'src/ui/exercises/doUndo.js', 'src/core/examples.js', 'src/core/backup.js', 'src/core/cloud.js',
  'src/content/lessons.js', 'src/content/words.js', 'src/content/cheatsheet.js',
  'src/ui/dom.js', 'src/ui/cubeview.js', 'src/ui/player.js', 'src/ui/moveinfo.js',
  'src/ui/pages/home.js', 'src/ui/pages/lesson.js', 'src/ui/pages/gym.js', 'src/ui/pages/dictionary.js', 'src/ui/pages/diary.js', 'src/ui/pages/settings.js', 'src/ui/pages/cheatsheet.js', 'src/ui/pages/guided.js', 'src/ui/guided/prepare.js', 'src/ui/guided/letters.js', 'src/ui/guided/words.js', 'src/ui/guided/solve.js',
  'src/ui/exercises/index.js', 'src/ui/exercises/letterQuiz.js', 'src/ui/exercises/letterFill.js', 'src/ui/exercises/setupDrill.js', 'src/ui/exercises/tracing.js', 'src/ui/exercises/parityDrill.js', 'src/ui/exercises/pairWords.js', 'src/ui/exercises/sequenceRecall.js', 'src/ui/exercises/helpers.js',
];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => { e.respondWith(caches.match(e.request).then((r) => r ?? fetch(e.request))); });
