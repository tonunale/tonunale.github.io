export type ChapterId = 'play' | 'projects' | 'about' | 'contact' | 'extras'

export type Chapter = {
  id: ChapterId
  label: string
  title: string
  body: string
  projects?: { name: string; year: string; blurb: string }[]
}

export const portfolioDisc = {
  id: 'portfolio',
  title: 'PORTFOLIO',
  subtitle: 'DISC 1',
  labelLine: 'PERSONAL WORKS · VOLUME ONE',
}

export const chapters: Chapter[] = [
  {
    id: 'play',
    label: 'Play',
    title: 'Welcome',
    body: 'Placeholder intro. This chapter will introduce who you are and what this disc contains — a short opening before the main features.',
  },
  {
    id: 'projects',
    label: 'Projects',
    title: 'Selected Works',
    body: 'Course and personal builds from the tonunale.github.io archive — open them from the Sites app on this computer.',
    projects: [
      {
        name: 'Project 1 — Batman',
        year: '3054',
        blurb: 'Early static page (/1).',
      },
      {
        name: 'AgriCulture',
        year: '3054',
        blurb: 'Food-is-culture explorer across several iterations (/3–/4, /6–/7, /10).',
      },
      {
        name: 'Activity 6 — Tic Tac Toe',
        year: '3054',
        blurb: 'Browser game (/8).',
      },
      {
        name: 'Activity 7 — React Router',
        year: '3054',
        blurb: 'Routing exercise (/9).',
      },
    ],
  },
  {
    id: 'about',
    label: 'About',
    title: 'About',
    body: 'Timothy O. Nunaley Jr. — computer science portfolio. This desk is the shell; the numbered project folders are the real coursework sites.',
  },
  {
    id: 'contact',
    label: 'Contact',
    title: 'Contact',
    body: 'GitHub: github.com/tonunale · Site: tonunale.github.io',
  },
  {
    id: 'extras',
    label: 'Extras',
    title: 'Extras',
    body: 'Credits, process notes, and behind-the-scenes material. Built with React Three Fiber as a top-loading disc experience.',
  },
]
