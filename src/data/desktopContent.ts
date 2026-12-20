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
 * Featured projects open in the same viewer as the My Work menu.
 * Opened from the computer homescreen / Sites app.
 */
export const portfolioSites = [
  {
    id: '2',
    name: 'Project 2',
    year: 'CSCI 3054',
    tagline: 'Global Crop & Culinary Explorer proposal',
    status: 'Live',
    accent: '#8b5cf6',
    href: '/#work/project-2',
  },
  {
    id: '3',
    name: 'Project 3',
    year: 'CSCI 3054',
    tagline: 'AgriCulture — Food Is Culture',
    status: 'Live',
    accent: '#14b8a6',
    href: '/#work/project-3',
  },
  {
    id: '4',
    name: 'Project 4',
    year: 'CSCI 3054',
    tagline: 'AgriCulture build',
    status: 'Live',
    accent: '#22c55e',
    href: '/#work/project-4',
  },
  {
    id: '5',
    name: 'Project 5',
    year: 'CSCI 3054',
    tagline: 'AgriCulture (Firebase)',
    status: 'Live',
    accent: '#84cc16',
    href: '/#work/project-5',
  },
  {
    id: '6',
    name: 'Project 6',
    year: 'CSCI 3054',
    tagline: 'AgriCulture React build',
    status: 'Live',
    accent: '#ef4444',
    href: '/#work/project-6',
  },
  {
    id: 'work',
    name: 'My Work',
    year: 'Portfolio',
    tagline: 'Browse the portfolio on TONPORT.me',
    status: 'Live',
    accent: '#64748b',
    href: '/#work',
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
