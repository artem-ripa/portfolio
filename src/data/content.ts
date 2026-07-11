// All site copy lives here — real data only.

import type { PlateVariant } from '../components/PlateScene'

export const projects: Array<{
  index: string
  title: string
  subtitle: string
  description: string
  tags: string[]
  link: string
  linkLabel: string
  variant: PlateVariant
  sky: string
}> = [
  {
    index: '01',
    title: 'AI Support Bot',
    subtitle: 'RAG support assistant',
    description:
      'A chatbot that answers from the client’s knowledge base (FAQ/PDF) through RAG and escalates hard questions to a human.',
    tags: ['n8n', 'OpenAI', 'RAG'],
    link: 'https://github.com/artem14883/demo-1-support-bot-rag',
    linkLabel: 'GitHub',
    variant: 'canyon',
    sky: '#f4e2c0',
  },
  {
    index: '02',
    title: 'AI Lead Qualifier',
    subtitle: 'Lead qualification, 24/7',
    description:
      'An assistant for car dealerships: form intake → LLM scores and sorts the lead → Google Sheets + a Gmail draft reply. A manager that never sleeps.',
    tags: ['n8n', 'OpenAI', 'Structured Output'],
    link: 'https://github.com/artem14883/demo-2-lead-qualification',
    linkLabel: 'GitHub',
    variant: 'dunes',
    sky: '#f7e6c4',
  },
  {
    index: '03',
    title: 'Content Automation',
    subtitle: 'Editorial pipeline',
    description:
      'A topic goes in → the LLM writes a structured first draft → pushed to Notion and logged in Google Sheets. Live presentation built with Three.js.',
    tags: ['n8n', 'OpenAI', 'Notion API', 'Three.js'],
    link: 'https://artem14883.github.io/demo-3-content-automation/',
    linkLabel: 'Live',
    variant: 'cairn',
    sky: '#f1e9d8',
  },
  {
    index: '04',
    title: 'Realco',
    subtitle: 'Real-estate landing',
    description:
      'A responsive landing page hand-coded from a Figma design. Three breakpoints, clean semantics.',
    tags: ['HTML', 'CSS', 'Figma'],
    link: 'https://artem14883.github.io/Realco/',
    linkLabel: 'Live',
    variant: 'arch',
    sky: '#f2e0c0',
  },
  {
    index: '05',
    title: 'Whirle',
    subtitle: 'Interactive landing',
    description:
      'A landing page with interactions and a hamburger menu, built without frameworks.',
    tags: ['HTML', 'CSS', 'JS'],
    link: 'https://artem14883.github.io/Whirle/',
    linkLabel: 'Live',
    variant: 'silk',
    sky: '#f6ead6',
  },
]

export const services = [
  {
    index: '01',
    title: 'AI Automation',
    description:
      'n8n, Make, LLM APIs (OpenAI), RAG, support bots, lead qualification — systems that never take a day off.',
  },
  {
    index: '02',
    title: 'Web Development',
    description:
      'React, TypeScript, landing pages and interactive web experiences built with Three.js and GSAP.',
  },
  {
    index: '03',
    title: 'B2B AI Integrations',
    description:
      'Embedding AI assistants into business processes — from car dealerships to service teams.',
  },
]

export const stack = [
  'n8n',
  'Make',
  'OpenAI / LLM APIs',
  'RAG',
  'React',
  'TypeScript',
  'Vite',
  'Three.js / R3F',
  'GSAP',
  'Docker',
  'HTML / CSS',
]

export const stats = [
  { value: '05', label: 'portfolio projects', count: 5, pad: 2, suffix: '' },
  { value: '03', label: 'AI automations', count: 3, pad: 2, suffix: '' },
  { value: '10+', label: 'technologies in the stack', count: 10, pad: 0, suffix: '+' },
  { value: '24/7', label: 'systems keep running', count: 0, pad: 0, suffix: '' },
]

export const manifesto =
  'From banking sales to AI automation. I build systems that run without me — and fast, beautiful web products that sell.'

// words that get the accent color during the scroll highlight
export const manifestoAccents = ['AI', 'automation.', 'without', 'me']

export const process = [
  {
    index: '01',
    title: 'Discovery',
    description:
      'I map the process: where leads, hours and money leak out. We agree on what gets automated and how we measure the result.',
  },
  {
    index: '02',
    title: 'Build',
    description:
      'I assemble the system: n8n workflows, LLM logic, integrations, front-end. You see progress, not promises.',
  },
  {
    index: '03',
    title: 'Deploy & Handover',
    description:
      'I ship to production, document everything and hand it over. The system runs without me — that is the whole point.',
  },
]

export const contacts = {
  email: 'ripaartem25@gmail.com',
  github: 'https://github.com/artem14883',
  githubLabel: 'github.com/artem14883',
  status: 'Open to freelance projects',
  location: 'Kyiv, Ukraine',
  coords: '50.4501° N, 30.5234° E',
}
