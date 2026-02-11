import type { Employee } from '../types/employee';

const departments = [
  'Engineering',
  'Product',
  'Design',
  'Sales',
  'HR',
  'Marketing'
] as const;

const roles = [
  'Junior Developer',
  'Developer',
  'Senior Developer',
  'Tech Lead',
  'Engineering Manager',
  'Product Manager',
  'Designer',
  'QA Engineer'
] as const;

const cities = [
  'San Francisco',
  'New York',
  'London',
  'Berlin',
  'Toronto',
  'Bangalore'
] as const;

const states = ['CA', 'NY', 'ON', 'BE', 'KA'] as const;
const countries = ['USA', 'Canada', 'Germany', 'India', 'UK'] as const;

const skillPool = [
  'React',
  'TypeScript',
  'Node.js',
  'GraphQL',
  'Python',
  'Go',
  'SQL',
  'AWS',
  'Kubernetes',
  'Docker'
] as const;

function pickRandom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickSomeSkills(): string[] {
  const count = 3 + Math.floor(Math.random() * 3); // 3–5 skills
  const shuffled = [...skillPool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count) as string[];
}

function randomDate(start: Date, end: Date): string {
  const time =
    start.getTime() + Math.random() * (end.getTime() - start.getTime());
  const d = new Date(time);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function generateMockEmployees(count: number): Employee[] {
  const employees: Employee[] = [];
  for (let i = 1; i <= count; i += 1) {
    const department = pickRandom(departments);
    const role = pickRandom(roles);
    const firstName = `User${i}`;
    const lastName = ['Smith', 'Johnson', 'Lee', 'Patel', 'Garcia', 'Kim'][
      i % 6
    ];
    const city = pickRandom(cities);
    const state = pickRandom(states);
    const country = pickRandom(countries);

    const salaryBase =
      department === 'Engineering' || department === 'Product' ? 80000 : 60000;
    const salary =
      salaryBase + Math.floor(Math.random() * 80000 / 5000) * 5000;

    const projects = Math.floor(Math.random() * 9); // 0–8
    const performanceRating = Number(
      (3 + Math.random() * 2).toFixed(1)
    ); // 3.0–5.0

    const employee: Employee = {
      id: i,
      name: `${firstName} ${lastName}`,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@company.com`,
      department,
      role,
      salary,
      joinDate: randomDate(new Date('2020-01-01'), new Date('2024-12-31')),
      isActive: Math.random() > 0.2,
      skills: pickSomeSkills(),
      address: {
        city,
        state,
        country
      },
      projects,
      lastReview: randomDate(new Date('2023-01-01'), new Date('2025-12-31')),
      performanceRating
    };

    employees.push(employee);
  }

  return employees;
}

