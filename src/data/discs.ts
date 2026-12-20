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
    body: 'Open the Sites app to follow AgriCulture from my first proposal to the React edition.',
    projects: [
      {
        name: 'AgriCulture',
        year: 'CSCI 3054',
        blurb: 'A culinary atlas exploring how staple crops shape regional cuisines.',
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
