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
    body: 'Placeholder project reel. Replace these entries with real case studies when ready.',
    projects: [
      {
        name: 'Signal Desk',
        year: '2024',
        blurb: 'A workspace product concept with live status surfaces.',
      },
      {
        name: 'Night Route',
        year: '2023',
        blurb: 'Navigation experiment focused on low-light readability.',
      },
      {
        name: 'Archive Lane',
        year: '2022',
        blurb: 'A browsing interface for long-form creative archives.',
      },
    ],
  },
  {
    id: 'about',
    label: 'About',
    title: 'About',
    body: 'Placeholder bio. Designer / developer notes, approach, and background will live here.',
  },
  {
    id: 'contact',
    label: 'Contact',
    title: 'Contact',
    body: 'Placeholder contact. Email, calendar, and social links go here when content is ready.',
  },
  {
    id: 'extras',
    label: 'Extras',
    title: 'Extras',
    body: 'Credits, process notes, and behind-the-scenes material. Built with React Three Fiber as a top-loading disc experience.',
  },
]
