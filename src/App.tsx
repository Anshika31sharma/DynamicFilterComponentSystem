import { useEffect, useMemo, useState } from 'react';
import './App.css';
import {
  Box,
  Button,
  Container,
  CssBaseline,
  Paper,
  Stack,
  Typography
} from '@mui/material';
import { differenceInCalendarDays, isAfter, isBefore, parseISO } from 'date-fns';
import type { Employee } from './types/employee';
import { filtersConfig } from './config/filtersConfig';
import type {
  FilterCondition,
  OperatorId
} from './types/filters';
import { FilterBuilder } from './components/FilterBuilder';
import { EmployeeTable } from './components/EmployeeTable';
import { generateMockEmployees } from './data/employees';
import { Download, FileJson } from 'lucide-react';

function normalizeString(value: unknown): string {
  return String(value ?? '').toLowerCase();
}

function applyTextOperator(
  operator: OperatorId,
  fieldValue: unknown,
  rawFilterValue: unknown
): boolean {
  const value = normalizeString(fieldValue);
  const filterValue = normalizeString(rawFilterValue);

  switch (operator) {
    case 'text_equals':
      return value === filterValue;
    case 'text_contains':
      return value.includes(filterValue);
    case 'text_starts_with':
      return value.startsWith(filterValue);
    case 'text_ends_with':
      return value.endsWith(filterValue);
    case 'text_not_contains':
      return !value.includes(filterValue);
    case 'text_regex': {
      try {
        // Do not lowercase here to respect user-provided pattern;
        // instead apply regex directly to the original string.
        const pattern = String(rawFilterValue ?? '');
        if (!pattern) return true;
        const regex = new RegExp(pattern);
        return regex.test(String(fieldValue ?? ''));
      } catch {
        // Invalid regex: treat as non-matching but don't break filtering
        return false;
      }
    }
    default:
      return true;
  }
}

function applyNumberOperator(
  operator: OperatorId,
  fieldValue: unknown,
  filterValue: unknown
): boolean {
  const num = Number(fieldValue);

  if (Number.isNaN(num)) return false;

  switch (operator) {
    case 'number_equals':
      return num === Number(filterValue);
    case 'number_not_equals':
      return num !== Number(filterValue);
    case 'number_gt':
      return num > Number(filterValue);
    case 'number_gte':
      return num >= Number(filterValue);
    case 'number_lt':
      return num < Number(filterValue);
    case 'number_lte':
      return num <= Number(filterValue);
    case 'number_between': {
      const [min, max] = (filterValue as [number?, number?]) ?? [];
      if (min != null && num < min) return false;
      if (max != null && num > max) return false;
      return true;
    }
    default:
      return true;
  }
}

function applyDateOperator(
  operator: OperatorId,
  fieldValue: unknown,
  filterValue: unknown
): boolean {
  const date = parseISO(String(fieldValue));
  if (Number.isNaN(date.getTime())) return false;

  switch (operator) {
    case 'date_before': {
      const target = parseISO(String(filterValue));
      return isBefore(date, target);
    }
    case 'date_after': {
      const target = parseISO(String(filterValue));
      return isAfter(date, target);
    }
    case 'date_between': {
      const [startRaw, endRaw] = (filterValue as [string?, string?]) ?? [];
      const start = startRaw ? parseISO(startRaw) : null;
      const end = endRaw ? parseISO(endRaw) : null;
      if (start && isBefore(date, start)) return false;
      if (end && isAfter(date, end)) return false;
      return true;
    }
    case 'date_last_30_days': {
      const today = new Date();
      const diff = differenceInCalendarDays(today, date);
      return diff >= 0 && diff <= 30;
    }
    default:
      return true;
  }
}

function applyBooleanOperator(
  operator: OperatorId,
  fieldValue: unknown,
  filterValue: unknown
): boolean {
  if (operator !== 'bool_is') return true;
  return Boolean(fieldValue) === Boolean(filterValue);
}

function applyArrayOperator(
  operator: OperatorId,
  fieldValue: unknown,
  filterValue: unknown
): boolean {
  const arr = Array.isArray(fieldValue) ? fieldValue : [];
  const values = Array.isArray(filterValue) ? filterValue : [];

  if (values.length === 0) return true;

  switch (operator) {
    case 'array_contains_any':
      return values.some((v) => arr.includes(v));
    case 'array_contains_all':
      return values.every((v) => arr.includes(v));
    case 'array_not_contains':
      return !values.some((v) => arr.includes(v));
    default:
      return true;
  }
}

function applySingleSelectOperator(
  operator: OperatorId,
  fieldValue: unknown,
  filterValue: unknown
): boolean {
  const value = String(fieldValue ?? '');
  const filter = String(filterValue ?? '');

  if (operator === 'single_is') return value === filter;
  if (operator === 'single_is_not') return value !== filter;
  return true;
}

function applyMultiSelectOperator(
  operator: OperatorId,
  fieldValue: unknown,
  filterValue: unknown
): boolean {
  const value = String(fieldValue ?? '');
  const filters = Array.isArray(filterValue) ? filterValue : [];

  if (filters.length === 0) return true;

  if (operator === 'multi_in') {
    return filters.includes(value);
  }
  if (operator === 'multi_not_in') {
    return !filters.includes(value);
  }
  return true;
}

function applyConditionToRow(
  row: Employee,
  condition: FilterCondition
): boolean {
  const { fieldId, operatorId, value } = condition;
  const field = filtersConfig.fields.find((f) => f.id === fieldId);
  if (!field || !operatorId) return true;

  const fieldValue = field.accessor(row);

  switch (field.type) {
    case 'text':
      return applyTextOperator(operatorId, fieldValue, value);
    case 'number':
      return applyNumberOperator(operatorId, fieldValue, value);
    case 'amount':
      return applyNumberOperator(operatorId, fieldValue, value);
    case 'date':
      return applyDateOperator(operatorId, fieldValue, value);
    case 'boolean':
      return applyBooleanOperator(operatorId, fieldValue, value);
    case 'array':
      return applyArrayOperator(operatorId, fieldValue, value);
    case 'singleSelect':
      return applySingleSelectOperator(operatorId, fieldValue, value);
    case 'multiSelect':
      return applyMultiSelectOperator(operatorId, fieldValue, value);
    default:
      return true;
  }
}

function applyFiltersToData(
  data: Employee[],
  conditions: FilterCondition[]
): Employee[] {
  if (conditions.length === 0) return data;

  // Group conditions by field; AND across different fields, OR within the same field
  const groups = new Map<string, FilterCondition[]>();
  for (const cond of conditions) {
    if (!cond.fieldId || !cond.operatorId) continue;
    const arr = groups.get(cond.fieldId) ?? [];
    arr.push(cond);
    groups.set(cond.fieldId, arr);
  }

  if (groups.size === 0) return data;

  return data.filter((row) => {
    for (const [, groupConditions] of groups) {
      // OR within same field
      const fieldMatches = groupConditions.some((cond) =>
        applyConditionToRow(row, cond)
      );
      if (!fieldMatches) {
        return false;
      }
    }
    return true;
  });
}

function App() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [conditions, setConditions] = useState<FilterCondition[]>([]);
  const [debouncedConditions, setDebouncedConditions] = useState<
    FilterCondition[]
  >([]);
  const [sortKey, setSortKey] = useState<
    | 'name'
    | 'email'
    | 'department'
    | 'role'
    | 'salary'
    | 'joinDate'
    | 'city'
    | 'projects'
    | 'performanceRating'
    | null
  >(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [visibleCount, setVisibleCount] = useState<number>(40);

  useEffect(() => {
    // Load local mock data synchronously; no external API required.
    try {
      setLoading(true);
      setError(null);
      const data = generateMockEmployees(80);
      setEmployees(data);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unknown error occurred';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Restore filters from localStorage on first load
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem('employeeFilters');
      if (stored) {
        const parsed = JSON.parse(stored) as FilterCondition[];
        if (Array.isArray(parsed)) {
          setConditions(parsed);
          setDebouncedConditions(parsed);
        }
      }
    } catch {
      // Ignore malformed stored filters
    }
  }, []);

  // Debounce filter application for better UX
  useEffect(() => {
    const handle = window.setTimeout(() => {
      setDebouncedConditions(conditions);
    }, 250);
    return () => {
      window.clearTimeout(handle);
    };
  }, [conditions]);

  // Persist filters
  useEffect(() => {
    try {
      window.localStorage.setItem(
        'employeeFilters',
        JSON.stringify(conditions)
      );
    } catch {
      // Ignore storage errors (e.g., quota exceeded)
    }
  }, [conditions]);

  const filteredEmployees = useMemo(
    () => applyFiltersToData(employees, debouncedConditions),
    [employees, debouncedConditions]
  );

  const sortedEmployees = useMemo(() => {
    if (!sortKey) return filteredEmployees;
    const data = [...filteredEmployees];
    data.sort((a, b) => {
      const directionFactor = sortDirection === 'asc' ? 1 : -1;
      const getValue = (emp: Employee) => {
        switch (sortKey) {
          case 'name':
            return emp.name;
          case 'email':
            return emp.email;
          case 'department':
            return emp.department;
          case 'role':
            return emp.role;
          case 'salary':
            return emp.salary;
          case 'joinDate':
            return emp.joinDate;
          case 'city':
            return emp.address.city;
          case 'projects':
            return emp.projects;
          case 'performanceRating':
            return emp.performanceRating;
          default:
            return '';
        }
      };

      const va = getValue(a);
      const vb = getValue(b);

      if (typeof va === 'number' && typeof vb === 'number') {
        return (va - vb) * directionFactor;
      }

      return String(va).localeCompare(String(vb)) * directionFactor;
    });
    return data;
  }, [filteredEmployees, sortKey, sortDirection]);

  const visibleEmployees = useMemo(
    () => sortedEmployees.slice(0, visibleCount),
    [sortedEmployees, visibleCount]
  );

  const hasMore = visibleCount < sortedEmployees.length;

  const handleRequestSort = (
    key:
      | 'name'
      | 'email'
      | 'department'
      | 'role'
      | 'salary'
      | 'joinDate'
      | 'city'
      | 'projects'
      | 'performanceRating'
  ) => {
    if (sortKey === key) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDirection('asc');
    }
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(sortedEmployees, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'employees-filtered.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCSV = () => {
    const header = [
      'id',
      'name',
      'email',
      'department',
      'role',
      'salary',
      'joinDate',
      'isActive',
      'skills',
      'city',
      'state',
      'country',
      'projects',
      'lastReview',
      'performanceRating'
    ];
    const rows = sortedEmployees.map((emp) => [
      emp.id,
      emp.name,
      emp.email,
      emp.department,
      emp.role,
      emp.salary,
      emp.joinDate,
      emp.isActive ? 'true' : 'false',
      emp.skills.join('|'),
      emp.address.city,
      emp.address.state,
      emp.address.country,
      emp.projects,
      emp.lastReview,
      emp.performanceRating
    ]);

    const csv = [header, ...rows]
      .map((cols) =>
        cols
          .map((col) => {
            const value = String(col ?? '');
            if (value.includes(',') || value.includes('"')) {
              return `"${value.replace(/"/g, '""')}"`;
            }
            return value;
          })
          .join(',')
      )
      .join('\r\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'employees-filtered.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  // Window-level infinite scroll: load more rows as the user nears the bottom
  useEffect(() => {
    const handleScroll = () => {
      if (!hasMore) return;
      const scrollPosition = window.scrollY + window.innerHeight;
      const threshold = document.documentElement.scrollHeight - 200;
      if (scrollPosition >= threshold) {
        setVisibleCount((prev) =>
          Math.min(prev + 40, sortedEmployees.length)
        );
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [hasMore, sortedEmployees.length]);

  return (
    <>
      <CssBaseline />
      <Container maxWidth="xl" className="app-root">
        <Box component={Paper} elevation={3} sx={{ p: 3, mb: 2 }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', sm: 'center' }}
          >
            <Box>
              <Typography variant="h4" gutterBottom>
                Dynamic Employee Filter
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Add filters to explore the employee dataset. Filters with
                different fields are combined with AND, while multiple filters
                on the same field are combined with OR.
              </Typography>
            </Box>
            <Stack direction="row" spacing={1}>
              <Button
                variant="outlined"
                size="small"
                startIcon={<FileJson size={16} />}
                onClick={handleExportJSON}
                aria-label="Export filtered results as JSON"
              >
                Export JSON
              </Button>
              <Button
                variant="contained"
                size="small"
                startIcon={<Download size={16} />}
                onClick={handleExportCSV}
                aria-label="Export filtered results as CSV"
              >
                Export CSV
              </Button>
            </Stack>
          </Stack>
        </Box>

        <Paper elevation={2} sx={{ p: 2, mb: 2 }}>
          <FilterBuilder
            fields={filtersConfig.fields}
            operatorsByFieldType={filtersConfig.operatorsByFieldType}
            conditions={conditions}
            onChange={setConditions}
            allEmployees={employees}
          />
        </Paper>

        {loading && (
          <Typography variant="body2" color="text.secondary">
            Loading employees from mock API...
          </Typography>
        )}

        {error && (
          <Typography variant="body2" color="error" sx={{ mb: 1 }}>
            {error}
          </Typography>
        )}

        <EmployeeTable
          employees={visibleEmployees}
          totalCount={employees.length}
          sortKey={sortKey}
          sortDirection={sortDirection}
          onRequestSort={handleRequestSort}
          hasMore={hasMore}
          onLoadMore={() => {
            setVisibleCount((prev) =>
              Math.min(prev + 40, sortedEmployees.length)
            );
          }}
        />
      </Container>
    </>
  );
}

export default App;
