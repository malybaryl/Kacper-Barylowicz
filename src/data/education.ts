import type { Locale } from '../utils/paths';

export type EducationStatus = 'in_progress' | 'completed' | 'planned';

export interface EducationItem {
  id: string;
  institution: string;
  period: string;
  field: string;
  faculty?: string;
  degreeLine: string;
  status: EducationStatus;
  statusLabel: string;
  note: string;
}

export interface EducationContent {
  stageNumber: string;
  stageSlug: string;
  title: string;
  subtitle: string;
  items: EducationItem[];
}

export const EDUCATION_DATA: Record<Locale, EducationContent> = {
  pl: {
    stageNumber: '06',
    stageSlug: 'build',
    title: 'Edukacja',
    subtitle: 'Fundament inżynierski z informatyki, aktualne studia magisterskie oraz planowany rozwój kompetencji zarządczych w IT.',
    items: [
      {
        id: 'us',
        institution: 'Uniwersytet Śląski w Katowicach',
        period: '2026 – 2027',
        field: 'Informatyka',
        faculty: 'Wydział Nauk Ścisłych i Technicznych',
        degreeLine: 'Studia magisterskie (II stopnia)',
        status: 'in_progress',
        statusLabel: 'W trakcie',
        note: 'Rozszerzanie wiedzy z zaawansowanej inżynierii oprogramowania, systemów rozproszonych oraz metod sztucznej inteligencji.',
      },
      {
        id: 'polsl',
        institution: 'Politechnika Śląska',
        period: '2022 – 2026',
        field: 'Informatyka',
        faculty: 'Wydział Automatyki, Elektroniki i Informatyki',
        degreeLine: 'Studia inżynierskie (I stopnia)',
        status: 'completed',
        statusLabel: 'Ukończone — inż.',
        note: 'Solidne podstawy algorytmiki, sieci komputerowych, inżynierii oprogramowania oraz praca inżynierska w obszarze systemów agentowych AI.',
      },
      {
        id: 'wsb',
        institution: 'Uniwersytet WSB Merito Chorzów',
        period: '2027 – 2030',
        field: 'Zarządzanie',
        faculty: 'Specjalność: Zarządzanie Projektami IT',
        degreeLine: 'Kolejny etap rozwoju akademickiego',
        status: 'planned',
        statusLabel: 'Planowany kierunek rozwoju',
        note: 'Świadomy krok w stronę łączenia wiedzy inżynierskiej z zarządzaniem zespołami, jakością procesów oraz projektami technologicznymi.',
      },
    ],
  },
  en: {
    stageNumber: '06',
    stageSlug: 'build',
    title: 'Education',
    subtitle: 'Engineering foundation in Computer Science, ongoing Master’s studies, and a planned management track for IT leadership.',
    items: [
      {
        id: 'us',
        institution: 'University of Silesia in Katowice',
        period: '2026 – 2027',
        field: 'Computer Science',
        faculty: 'Faculty of Science and Technology',
        degreeLine: "Master's Degree (Second-Cycle)",
        status: 'in_progress',
        statusLabel: 'In progress',
        note: 'Deepening expertise in advanced software engineering, distributed systems, and applied artificial intelligence.',
      },
      {
        id: 'polsl',
        institution: 'Silesian University of Technology',
        period: '2022 – 2026',
        field: 'Computer Science',
        faculty: 'Faculty of Automatic Control, Electronics, and Computer Science',
        degreeLine: "Bachelor of Engineering (B.Eng.)",
        status: 'completed',
        statusLabel: 'Completed — B.Eng.',
        note: 'Strong foundations in algorithms, computer networks, and software engineering, culminating in an engineering thesis on AI computer-use agents.',
      },
      {
        id: 'wsb',
        institution: 'WSB Merito University Chorzów',
        period: '2027 – 2030',
        field: 'Management',
        faculty: 'Specialization: IT Project Management',
        degreeLine: 'Next academic milestone',
        status: 'planned',
        statusLabel: 'Planned Next Step',
        note: 'Developing leadership, delivery management, and IT project governance competencies to complement a hands-on engineering background.',
      },
    ],
  },
};

export function getEducationData(locale: Locale): EducationContent {
  return EDUCATION_DATA[locale];
}
