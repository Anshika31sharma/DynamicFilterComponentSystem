import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  Typography,
} from "@mui/material";
import type { Employee } from "../types/employee";

export interface EmployeeTableProps {
  employees: Employee[];
  totalCount: number;
  sortKey:
    | "name"
    | "email"
    | "department"
    | "role"
    | "salary"
    | "joinDate"
    | "city"
    | "projects"
    | "performanceRating"
    | null;
  sortDirection: "asc" | "desc";
  onRequestSort: (
    key:
      | "name"
      | "email"
      | "department"
      | "role"
      | "salary"
      | "joinDate"
      | "city"
      | "projects"
      | "performanceRating",
  ) => void;
  hasMore?: boolean;
}

export function EmployeeTable({
  employees,
  totalCount,
  sortKey,
  sortDirection,
  onRequestSort,
  hasMore,
}: EmployeeTableProps) {
  const hasResults = employees.length > 0;

  return (
    <TableContainer component={Paper} className="table-wrapper">
      <Typography
        variant="subtitle2"
        sx={{ p: 2, pb: 0, display: "flex", gap: 2 }}
        aria-live="polite"
      >
        <span>Total records: {totalCount}</span>
        <span>Filtered records: {employees.length}</span>
      </Typography>
      <Table size="small" aria-label="employees table">
        <TableHead>
          <TableRow>
            <TableCell
              align="center"
              sortDirection={sortKey === "name" ? sortDirection : false}
            >
              <TableSortLabel
                active={sortKey === "name"}
                direction={sortKey === "name" ? sortDirection : "asc"}
                onClick={() => onRequestSort("name")}
              >
                Name
              </TableSortLabel>
            </TableCell>
            <TableCell
              align="center"
              sortDirection={sortKey === "projects" ? sortDirection : false}
            >
              <TableSortLabel
                active={sortKey === "projects"}
                direction={sortKey === "projects" ? sortDirection : "asc"}
                onClick={() => onRequestSort("projects")}
              >
                Projects
              </TableSortLabel>
            </TableCell>
            <TableCell
              align="center"
              sortDirection={
                sortKey === "performanceRating" ? sortDirection : false
              }
            >
              <TableSortLabel
                active={sortKey === "performanceRating"}
                direction={
                  sortKey === "performanceRating" ? sortDirection : "asc"
                }
                onClick={() => onRequestSort("performanceRating")}
              >
                Rating
              </TableSortLabel>
            </TableCell>
            <TableCell>Active</TableCell>
            <TableCell
              align="center"
              sortDirection={sortKey === "email" ? sortDirection : false}
            >
              <TableSortLabel
                active={sortKey === "email"}
                direction={sortKey === "email" ? sortDirection : "asc"}
                onClick={() => onRequestSort("email")}
              >
                Email
              </TableSortLabel>
            </TableCell>
            <TableCell
              align="center"
              sortDirection={sortKey === "department" ? sortDirection : false}
            >
              <TableSortLabel
                active={sortKey === "department"}
                direction={sortKey === "department" ? sortDirection : "asc"}
                onClick={() => onRequestSort("department")}
              >
                Department
              </TableSortLabel>
            </TableCell>
            <TableCell
              align="center"
              sortDirection={sortKey === "role" ? sortDirection : false}
            >
              <TableSortLabel
                active={sortKey === "role"}
                direction={sortKey === "role" ? sortDirection : "asc"}
                onClick={() => onRequestSort("role")}
              >
                Role
              </TableSortLabel>
            </TableCell>
            <TableCell
              align="center"
              sortDirection={sortKey === "salary" ? sortDirection : false}
            >
              <TableSortLabel
                active={sortKey === "salary"}
                direction={sortKey === "salary" ? sortDirection : "asc"}
                onClick={() => onRequestSort("salary")}
              >
                Salary
              </TableSortLabel>
            </TableCell>
            <TableCell
              sx={{ minWidth: 130 }}
              sortDirection={sortKey === "joinDate" ? sortDirection : false}
              align="center"
            >
              <TableSortLabel
                active={sortKey === "joinDate"}
                direction={sortKey === "joinDate" ? sortDirection : "asc"}
                onClick={() => onRequestSort("joinDate")}
              >
                Join date
              </TableSortLabel>
            </TableCell>
            <TableCell
              align="center"
              sortDirection={sortKey === "city" ? sortDirection : false}
            >
              <TableSortLabel
                active={sortKey === "city"}
                direction={sortKey === "city" ? sortDirection : "asc"}
                onClick={() => onRequestSort("city")}
              >
                City
              </TableSortLabel>
            </TableCell>
            <TableCell
              align="center"
              sx={{
                maxWidth: 180,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              <span>Skills</span>
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {!hasResults && (
            <TableRow>
              <TableCell colSpan={11} align="center">
                <Typography variant="body2" color="text.secondary">
                  No results match the selected filters.
                </Typography>
              </TableCell>
            </TableRow>
          )}

          {employees.map((emp) => (
            <TableRow key={emp.id} hover>
              <TableCell>{emp.name}</TableCell>
              <TableCell align="center">{emp.projects}</TableCell>
              <TableCell align="center">{emp.performanceRating}</TableCell>
              <TableCell align="center">
                {emp.isActive ? "Yes" : "No"}
              </TableCell>
              <TableCell>{emp.email}</TableCell>
              <TableCell align="center">{emp.department}</TableCell>
              <TableCell align="center">{emp.role}</TableCell>
              <TableCell align="center">
                {emp.salary.toLocaleString("en-US", {
                  style: "currency",
                  currency: "USD",
                  maximumFractionDigits: 0,
                })}
              </TableCell>
              <TableCell sx={{ minWidth: 130 }} align="center">
                {emp.joinDate}
              </TableCell>
              <TableCell align="center">{emp.address.city}</TableCell>
              <TableCell
                align="center"
                sx={{
                  maxWidth: 180,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
                title={emp.skills.join(", ")}
              >
                {emp.skills.join(", ")}
              </TableCell>
            </TableRow>
          ))}
          {hasMore && hasResults && (
            <TableRow>
              <TableCell colSpan={11} align="center">
                <Typography variant="body2" color="text.secondary">
                  Scroll to load more…
                </Typography>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export default EmployeeTable;
