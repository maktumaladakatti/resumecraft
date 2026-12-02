import type { ResumeContent } from '../../lib/types';

/** Fictional sample resume used on the landing page (public, invented data). */
export const sampleContent: ResumeContent = {
  personal: {
    fullName: 'Aarav Sharma',
    email: 'aarav.sharma@example.com',
    phone: '+91 98000 00000',
    location: 'Hubballi, Karnataka',
    url: 'linkedin.com/in/aaravsharma-example',
  },
  summary:
    'Second-year computer science student who enjoys building small, useful web apps. Comfortable with Python and React, currently learning databases and testing through coursework and club projects.',
  education: [
    {
      institution: 'Example Institute of Technology',
      degree: 'B.E. Computer Science and Engineering',
      year: '2028 (expected)',
    },
    {
      institution: 'Example PU College',
      degree: 'Pre-University — Science (PCMB)',
      year: '2024',
    },
  ],
  skills: ['Python', 'React', 'TypeScript', 'HTML & CSS', 'Git', 'SQL basics'],
  projects: [
    {
      name: 'Attendance Tracker',
      description:
        'A small web app that lets class representatives record daily attendance and export a monthly summary sheet.',
      url: '',
    },
    {
      name: 'Library Book Finder',
      description:
        'Search tool for the college library catalogue with filters for subject and availability, built for a design-thinking project.',
      url: '',
    },
  ],
  experience: [
    {
      organization: 'Developers Club, Example Institute',
      role: 'Volunteer — Workshop Support',
      dates: '2026 — present',
      description: 'Help set up lab machines and assist first-year students during weekend coding workshops.',
    },
  ],
  certifications: [
    { name: 'Python for Everybody — Specialization', issuer: 'Coursera (University of Michigan)', year: '2025', url: '' },
  ],
};
