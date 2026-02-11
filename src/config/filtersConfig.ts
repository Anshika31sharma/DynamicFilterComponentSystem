import type { FiltersConfig, OperatorDefinition } from '../types/filters';
import type { Employee } from '../types/employee';

const textOperators: OperatorDefinition[] = [
  { id: 'text_equals', label: 'Equals', valueInput: 'text' },
  { id: 'text_contains', label: 'Contains', valueInput: 'text' },
  { id: 'text_starts_with', label: 'Starts with', valueInput: 'text' },
  { id: 'text_ends_with', label: 'Ends with', valueInput: 'text' },
  { id: 'text_not_contains', label: 'Does not contain', valueInput: 'text' },
  { id: 'text_regex', label: 'Matches regex', valueInput: 'text' }
];

const numberOperators: OperatorDefinition[] = [
  { id: 'number_equals', label: 'Equals', valueInput: 'number' },
  { id: 'number_not_equals', label: 'Not equals', valueInput: 'number' },
  { id: 'number_gt', label: 'Greater than', valueInput: 'number' },
  { id: 'number_gte', label: 'Greater than or equal', valueInput: 'number' },
  { id: 'number_lt', label: 'Less than', valueInput: 'number' },
  { id: 'number_lte', label: 'Less than or equal', valueInput: 'number' },
  { id: 'number_between', label: 'Between', valueInput: 'numberRange' }
];

const dateOperators: OperatorDefinition[] = [
  { id: 'date_before', label: 'Before', valueInput: 'date' },
  { id: 'date_after', label: 'After', valueInput: 'date' },
  { id: 'date_between', label: 'Between', valueInput: 'dateRange' },
  { id: 'date_last_30_days', label: 'Last 30 days', valueInput: 'none' }
];

const booleanOperators: OperatorDefinition[] = [
  { id: 'bool_is', label: 'Is', valueInput: 'boolean' }
];

const arrayOperators: OperatorDefinition[] = [
  { id: 'array_contains_any', label: 'Contains any', valueInput: 'array' },
  { id: 'array_contains_all', label: 'Contains all', valueInput: 'array' },
  { id: 'array_not_contains', label: 'Does not contain', valueInput: 'array' }
];

const singleSelectOperators: OperatorDefinition[] = [
  { id: 'single_is', label: 'Is', valueInput: 'singleSelect' },
  { id: 'single_is_not', label: 'Is not', valueInput: 'singleSelect' }
];

const multiSelectOperators: OperatorDefinition[] = [
  { id: 'multi_in', label: 'In', valueInput: 'multiSelect' },
  { id: 'multi_not_in', label: 'Not in', valueInput: 'multiSelect' }
];

export const filtersConfig: FiltersConfig = {
  fields: [
    {
      id: 'name',
      label: 'Name',
      type: 'text',
      accessor: (row: Employee) => row.name
    },
    {
      id: 'email',
      label: 'Email',
      type: 'text',
      accessor: (row: Employee) => row.email
    },
    {
      id: 'department',
      label: 'Department',
      type: 'singleSelect',
      accessor: (row: Employee) => row.department,
      options: [
        'Engineering',
        'Product',
        'Design',
        'Sales',
        'HR',
        'Marketing'
      ].map((value) => ({ value, label: value }))
    },
    {
      id: 'role',
      label: 'Role',
      type: 'text',
      accessor: (row: Employee) => row.role
    },
    {
      id: 'salary',
      label: 'Salary',
      type: 'amount',
      accessor: (row: Employee) => row.salary
    },
    {
      id: 'joinDate',
      label: 'Join date',
      type: 'date',
      accessor: (row: Employee) => row.joinDate
    },
    {
      id: 'isActive',
      label: 'Active',
      type: 'boolean',
      accessor: (row: Employee) => row.isActive
    },
    {
      id: 'skills',
      label: 'Skills',
      type: 'array',
      accessor: (row: Employee) => row.skills
    },
    {
      id: 'address.city',
      label: 'City',
      type: 'text',
      accessor: (row: Employee) => row.address.city
    },
    {
      id: 'projects',
      label: 'Projects',
      type: 'number',
      accessor: (row: Employee) => row.projects
    },
    {
      id: 'performanceRating',
      label: 'Performance rating',
      type: 'number',
      accessor: (row: Employee) => row.performanceRating
    }
  ],
  operatorsByFieldType: {
    text: textOperators,
    number: numberOperators,
    date: dateOperators,
    amount: [
      { id: 'number_between', label: 'Between', valueInput: 'amountRange' }
    ],
    singleSelect: singleSelectOperators,
    multiSelect: multiSelectOperators,
    boolean: booleanOperators,
    array: arrayOperators
  }
};

