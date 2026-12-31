export type Role = 'student' | 'staff';
export type Status = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type EventInfo = {
  id: string; title: string; venue: string; startsAt: string; category: string;
  description: string; capacity: number; art: string;
};
export type Resource = EventInfo & { seatsAvailable: number };
export type Booking = {
  id: string; resourceId: string; student: string; status: Status; createdAt: string;
};
export type PageData = {
  data: Resource[];
  meta: { page: number; limit: number; total: number; totalPages: number };
};

function event(n: number, title: string, venue: string, time: string, category: string,
  art: string, capacity: number, description: string): EventInfo {
  return {
    id: '03900000-0000-4000-8000-' + String(n).padStart(12, '0'),
    title, venue, category, art, capacity, description, startsAt: '2027-' + time + ':00+05:00',
  };
}

// The midterm event IDs are stable, so links survive a catalogue update.
export const events = [
  event(1, 'Web Engineering Forum', 'Main Auditorium', '01-12T14:00', 'Talk', 'web', 60,
    'See how student teams took their web apps from a first prototype to launch. Bring a question about architecture, testing or the trade-offs behind a design decision.'),
  event(2, 'Cloud & DevOps Workshop', 'Computing Lab 3', '01-14T10:00', 'Workshop', 'cloud', 2,
    'Package a web app in a container and set up a deployment pipeline with a mentor. Bring a laptop with Git and Docker installed.'),
  event(3, 'Research Poster Showcase', 'Innovation Hall', '01-16T11:30', 'Exhibition', 'poster', 1,
    'Explore research projects from across the computing department. Meet the student authors and try their interactive demonstrations.'),
  event(4, 'Design Systems Studio', 'Design Lab', '01-19T13:00', 'Workshop', 'studio', 24,
    'Work in pairs to build accessible controls for a shared component library. Bring a design you would like to test.'),
  event(5, 'Campus Tech Roundtable', 'Seminar Room 2', '01-21T15:00', 'Discussion', 'talk', 12,
    'Compare approaches to student-led technology projects and find collaborators for a new campus tool.'),
  event(6, 'Open Mic Evening', 'Student Centre', '01-23T17:30', 'Performance', 'mic', 80,
    'Hear original songs, stories and poetry from the campus arts society. Reserve an audience seat or sign up to perform at the venue.'),
  event(7, 'Robotics Open Lab', 'Robotics Lab', '01-26T10:30', 'Exhibition', 'studio', 32,
    'Meet the builders behind the robotics team and test a line-following robot on the lab course.'),
  event(8, 'Introduction to UI Design', 'Design Lab', '02-02T13:30', 'Workshop', 'web', 30,
    'Sketch a sign-in flow and turn it into a clickable prototype with feedback from design students. No prior experience needed.'),
  event(9, 'Student Startup Pitch', 'Main Auditorium', '02-05T16:00', 'Talk', 'talk', 120,
    'Watch student founders demonstrate their products and ask the panel how to validate a first idea.'),
];

export const nextSteps: Record<Status, Status[]> = {
  pending: ['confirmed', 'cancelled'], confirmed: ['completed', 'cancelled'],
  completed: [], cancelled: [],
};

export function formatDate(time: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Karachi', ...options }).format(new Date(time));
}
export const clock = (time: string) => formatDate(time, {hour: 'numeric', minute: '2-digit'});
export const day = (time: string) => formatDate(time, {weekday:'short', month:'short', day:'numeric'});
