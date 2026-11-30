export const CONTACT_EMAIL = 'hello@example.com'

/**
 * Songs I coded to — real files from `public/music/` (also listed in tracks.json).
 */
export const codedToPlaylist = [
  {
    id: 'after-you',
    title: 'After You',
    artist: 'Kanye West',
    note: 'Late sessions',
    file: 'After You - Kanye West [ ezmp3.cc ].mp3',
  },
  {
    id: 'duvet',
    title: 'Duvet',
    artist: 'Bôa',
    note: 'Prototype nights',
    file: 'Bôa - Duvet (Official Video).mp3',
  },
  {
    id: 'cherry-waves',
    title: 'Cherry Waves',
    artist: 'Deftones',
    note: 'Deep work',
    file: 'Cherry Waves.mp3',
  },
  {
    id: 'change',
    title: 'Change (In The House Of Flies)',
    artist: 'Deftones',
    note: 'Layout systems',
    file: 'Deftones - Change (In The House Of Flies) [Official Music Video].mp3',
  },
  {
    id: 'snow-skyami',
    title: 'Snow in Skyami',
    artist: 'Future',
    note: 'Ship window',
    file: 'Future - Snow in Skyami (Official Audio).mp3',
  },
  {
    id: 'stranger',
    title: 'stranger',
    artist: 'Jhené Aiko',
    note: 'Headphones preferred',
    file: 'Jhené Aiko - stranger (Audio).mp3',
  },
  {
    id: 'untitled-05',
    title: 'Untitled 05 (LoVibe. Remix)',
    artist: 'Kendrick Lamar',
    note: 'Debugging',
    file: 'Kendrick Lamar - Untitled 05 (LoVibe. Remix).mp3',
  },
  {
    id: 'lies',
    title: 'Lies in the Eyes of Love',
    artist: 'Unknown',
    note: 'Focus loop',
    file: 'Lies in the Eyes of Love.mp3',
  },
  {
    id: 'little-bit',
    title: 'Little Bit',
    artist: 'Lykke Li',
    note: 'Soft polish',
    file: 'Lykke Li - Little Bit.mp3',
  },
  {
    id: 'come-as-you-are',
    title: 'Come As You Are',
    artist: 'Nirvana',
    note: 'Final pass',
    file: 'Nirvana - Come As You Are (Official Music Video).mp3',
  },
  {
    id: 'evil-jordan',
    title: 'Evil Jordan',
    artist: 'Playboi Carti',
    note: 'Energy spike',
    file: '[HIGHEST QUALITY] Playboi Carti - Evil Jordan (Official Music Video) [4K 60FPS]  (Better Audio) [ ezmp3.cc ].mp3',
  },
  {
    id: 'can-u-be',
    title: 'can u be',
    artist: 'Kanye West',
    note: 'Green pixel rain',
    file: 'kanye west - can u be (best quality) [ ezmp3.cc ].mp3',
  },
] as const

/**
 * Portfolio site shortcuts on the computer homescreen.
 * Placeholders until real case-study pages are wired up.
 */
export const portfolioSites = [
  {
    id: 'signal-desk',
    name: 'Signal Desk',
    year: '2024',
    tagline: 'Workspace product concept',
    status: 'Coming soon',
    accent: '#3b82f6',
  },
  {
    id: 'night-route',
    name: 'Night Route',
    year: '2023',
    tagline: 'Low-light navigation experiment',
    status: 'Coming soon',
    accent: '#8b5cf6',
  },
  {
    id: 'archive-lane',
    name: 'Archive Lane',
    year: '2022',
    tagline: 'Long-form creative archive',
    status: 'Coming soon',
    accent: '#14b8a6',
  },
  {
    id: 'studio-os',
    name: 'Studio OS',
    year: 'WIP',
    tagline: 'This desk — interactive portfolio shell',
    status: 'In progress',
    accent: '#f59e0b',
  },
] as const

/** Recycle Bin — discarded ideas, failed experiments, funny commits. */
export const recycleBinItems = [
  {
    id: 'idea-parallax',
    name: 'parallax_desk_v0.psd',
    kind: 'Discarded idea',
    detail: 'Too motion-sick. Kept the dust motes instead.',
  },
  {
    id: 'exp-physics',
    name: 'cd_tray_physics.js',
    kind: 'Failed experiment',
    detail: 'Rigid-body tray clipped through the desk. Soft eased hinge won.',
  },
  {
    id: 'commit-fix',
    name: 'fix: it works on my machine',
    kind: 'Funny commit',
    detail: 'It did not work on anyone else’s machine.',
  },
  {
    id: 'idea-clippy',
    name: 'clippy_portfolio_helper.html',
    kind: 'Discarded idea',
    detail: 'It kept asking if I was writing a letter. I was writing CSS.',
  },
  {
    id: 'exp-bloom',
    name: 'full_scene_bloom.ts',
    kind: 'Failed experiment',
    detail: 'Fried the frame budget. Bloom stays on the phosphor only.',
  },
] as const
