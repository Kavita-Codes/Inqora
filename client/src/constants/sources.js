import { BookOpen, FileText, Film, Globe, Image as ImageIcon, Newspaper, PlayCircle } from 'lucide-react'

export const SOURCES = ['All', 'Web', 'News', 'Videos', 'Research']

export const SOURCE_TABS = ['All', 'Web', 'Images', 'GIFs', 'PDFs', 'News', 'Videos', 'Research']

export const sourceTone = {
  Research: 'bg-primary-container text-on-primary-container',
  Docs: 'bg-primary-container text-on-primary-container',
  Web: 'bg-surface-container text-on-surface-variant',
  News: 'bg-surface-container text-on-surface-variant',
  Videos: 'bg-surface-container text-on-surface-variant',
  Images: 'bg-surface-container text-on-surface-variant',
  GIFs: 'bg-surface-container text-on-surface-variant',
  PDFs: 'bg-surface-container text-on-surface-variant',
  All: 'bg-primary-container text-on-primary-container'
}

export const SOURCE_DETAILS = [
  {
    name: 'Web',
    icon: Globe,
    tagline: 'Open web pages',
    description:
      'Reference pages, official documentation and long-form articles from across the open web, ranked for the query you actually typed.',
    highlights: ['Relevance-ranked results', 'Authoritative domains lifted higher']
  },
  {
    name: 'News',
    icon: Newspaper,
    tagline: 'Current reporting',
    description:
      'Recent coverage from news publishers, so you see what changed this week instead of evergreen pages that never move.',
    highlights: ['Recent window, newest first', 'Publisher and date on every card']
  },
  {
    name: 'Videos',
    icon: PlayCircle,
    tagline: 'Talks and walkthroughs',
    description:
      'Video results from YouTube, Vimeo and TED with thumbnails, so a talk or walkthrough is one click away.',
    highlights: ['Thumbnail previews', 'Opens the original video page']
  },
  {
    name: 'Research',
    icon: BookOpen,
    tagline: 'Papers and studies',
    description:
      'Academic indexes and pre-print servers for the work behind the headline: arXiv, Nature, IEEE, Springer, PubMed and more.',
    highlights: ['Peer-reviewed and pre-print sources', 'Cited source and publication date']
  }
]

/**
 * Result types that sit on top of the four source groups. These are the formats a
 * single multisearch returns at once, which is what keeps Inqora different from a
 * classic search engine or a chat assistant.
 */
export const RESULT_TYPES = [
  {
    name: 'PDFs',
    icon: FileText,
    tagline: 'Documents in one click',
    description:
      'Reports, syllabi, specifications and papers that live as PDFs. Inqora lifts them into the same ranked list instead of burying them behind a file-type operator.',
    highlights: ['Document results detected from the link itself', 'Own PDF filter on the results page']
  },
  {
    name: 'Images',
    icon: ImageIcon,
    tagline: 'Reference visuals',
    description:
      'Images found alongside your results, shown as a gallery with their source, so a diagram, chart or photo is one click away.',
    highlights: ['Gallery view on every search', 'Broken images drop out automatically']
  },
  {
    name: 'GIFs',
    icon: Film,
    tagline: 'Animated clips',
    description:
      'Animated results pulled from GIF hosts when your query suits them, kept in their own filter so the reading list stays clean.',
    highlights: ['Separate GIF filter', 'Never mixed into text results']
  }
]
