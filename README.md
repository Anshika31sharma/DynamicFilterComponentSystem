# Edstruments - Dynamic Employee Filter

A powerful, responsive employee data management application built with **React**, **TypeScript**, and **Vite**. It features a configurable filter builder with support for multiple field types, a sortable data table with infinite scroll, and export capabilities for JSON and CSV.

## ✨ Features

- 🔍 **Dynamic Filter Builder** with support for text, numbers, dates, booleans, arrays, and single/multi-select fields

- 📋 **EmployeeTable Component** displaying sortable columns for name, email, department, role, salary, join date, city, projects, and performance rating

- 🎯 **Advanced Filter Logic** — filters on different fields combine with AND; multiple filters on the same field combine with OR

- 💾 **Filter Persistence** — selected filters are saved to `localStorage` and restored on page reload

- ⚡ **Debounced Filtering** (250ms) for smooth UX when typing or changing filter values

- 📤 **Export to JSON/CSV** — download filtered and sorted results with one click

- ♾️ **Infinite Scroll** — loads 40 rows at a time as you scroll for better performance with large datasets

- 📱 **Responsive Design** powered by Material UI, optimized for mobile, tablet, and desktop

- 🎨 **Material UI Components** for a consistent, accessible UI with form controls, tables, and typography

## 🛠️ Tech Stack

| Tool             | Purpose                        |
|------------------|--------------------------------|
| Vite 7           | Build tool and dev server      |
| React 19         | UI library                     |
| TypeScript       | Type safety and development    |
| Material UI 7    | UI components and styling      |
| date-fns         | Date parsing and comparison    |
| Lucide React     | Icons                          |
| mock-json-api    | Optional mock API server       |

## 📦 Installation

### 1. Clone the repository

```bash
git clone https://github.com/Anshika31sharma/DynamicFilterComponentSystem
cd DynamicFilterComponentSystem
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

### 4. Open your browser

Navigate to [http://localhost:5173](http://localhost:5173) to see the app.

## 📖 Component Usage Examples

### FilterBuilder

The `FilterBuilder` manages a list of filter conditions. Pass field definitions, operator mappings, and callbacks to handle changes.

```tsx
import { FilterBuilder } from './components/FilterBuilder';
import { filtersConfig } from './config/filtersConfig';

<FilterBuilder
  fields={filtersConfig.fields}
  operatorsByFieldType={filtersConfig.operatorsByFieldType}
  conditions={conditions}
  onChange={setConditions}
  allEmployees={employees}
/>
```

**Props:**

| Prop                   | Type                      | Description                                   |
|------------------------|---------------------------|-----------------------------------------------|
| `fields`               | `FieldDefinition[]`       | Available fields to filter on                 |
| `operatorsByFieldType` | `Record<string, OperatorDefinition[]>` | Operators per field type             |
| `conditions`           | `FilterCondition[]`       | Current filter conditions                     |
| `onChange`             | `(conditions: FilterCondition[]) => void` | Called when conditions change         |
| `allEmployees`         | `Employee[]`               | Used for array/skills autocomplete options    |

### FilterRow

Renders a single filter condition row with field selector, operator selector, and value input. Use inside `FilterBuilder`.

```tsx
import { FilterRow } from './components/FilterRow';

<FilterRow
  key={condition.id}
  condition={condition}
  fields={fields}
  operators={operatorsForField}
  onChange={(updated) => updateCondition(condition.id, updated)}
  onRemove={() => removeCondition(condition.id)}
  allEmployees={allEmployees}
/>
```

### EmployeeTable

Displays employee data with sortable columns and infinite scroll hint.

```tsx
import { EmployeeTable } from './components/EmployeeTable';

<EmployeeTable
  employees={visibleEmployees}
  totalCount={employees.length}
  sortKey={sortKey}
  sortDirection={sortDirection}
  onRequestSort={handleRequestSort}
  hasMore={hasMore}
/>
```

**Props:**

| Prop             | Type                        | Description                           |
|------------------|-----------------------------|---------------------------------------|
| `employees`      | `Employee[]`                 | Rows to display                       |
| `totalCount`     | `number`                     | Total record count before filtering   |
| `sortKey`        | `string \| null`             | Current sort column                   |
| `sortDirection`  | `'asc' \| 'desc'`           | Sort order                            |
| `onRequestSort`  | `(key: string) => void`     | Called when column header is clicked  |
| `hasMore`        | `boolean?`                  | Whether more rows can be loaded       |

## 🔧 Scripts

| Command        | Description                    |
|----------------|--------------------------------|
| `npm run dev`  | Start Vite dev server          |
| `npm run build`| Build for production           |
| `npm run preview` | Preview production build   |
| `npm run lint` | Run ESLint                     |
| `npm run mock-api` | Start optional mock API server |

## 📁 Project Structure

```
edstruments/
├── src/
│   ├── components/       # FilterBuilder, FilterRow, EmployeeTable
│   ├── config/           # filtersConfig.ts - field and operator definitions
│   ├── data/             # Mock employee data generator
│   ├── types/            # Employee, filters, and FieldDefinition types
│   └── App.tsx           # Main app with filter logic and state
├── mock-api-server.cjs   # Optional REST mock server
└── package.json
```

## Author

**Anshika Sharma**
