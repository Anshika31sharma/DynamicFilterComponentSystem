import { useMemo } from "react";
import {
  Box,
  Checkbox,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import type {
  FieldDefinition,
  FilterCondition,
  OperatorDefinition,
  ValueInputKind,
} from "../types/filters";
import { Trash2 } from "lucide-react";
import IconButton from "@mui/material/IconButton";
import type { Employee } from "../types/employee";

export interface FilterRowProps {
  condition: FilterCondition;
  fields: FieldDefinition[];
  operators: OperatorDefinition[];
  onChange: (updated: FilterCondition) => void;
  onRemove: () => void;
  allEmployees: Employee[];
}

function renderValueInput(
  kind: ValueInputKind,
  condition: FilterCondition,
  onChange: (value: unknown) => void,
  field?: FieldDefinition,
  allEmployees?: Employee[],
) {
  switch (kind) {
    case "text":
      return (
        <TextField
          size="small"
          label="Value"
          value={(condition.value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    case "number":
      return (
        <TextField
          size="small"
          type="number"
          label="Value"
          value={(condition.value as number | "") ?? ""}
          onChange={(e) =>
            onChange(e.target.value === "" ? "" : Number(e.target.value))
          }
        />
      );
    case "numberRange": {
      const [min, max] = (condition.value as number[]) || [];
      return (
        <Box sx={{ display: "flex", gap: 1 }}>
          <TextField
            size="small"
            type="number"
            label="Min"
            value={min ?? ""}
            onChange={(e) =>
              onChange([
                e.target.value === "" ? undefined : Number(e.target.value),
                max,
              ])
            }
          />
          <TextField
            size="small"
            type="number"
            label="Max"
            value={max ?? ""}
            onChange={(e) =>
              onChange([
                min,
                e.target.value === "" ? undefined : Number(e.target.value),
              ])
            }
          />
        </Box>
      );
    }
    case "amountRange": {
      const [min, max] = (condition.value as number[]) || [];
      return (
        <Box sx={{ display: "flex", gap: 1 }}>
          <TextField
            size="small"
            type="number"
            label="Min amount"
            value={min ?? ""}
            onChange={(e) =>
              onChange([
                e.target.value === "" ? undefined : Number(e.target.value),
                max,
              ])
            }
          />
          <TextField
            size="small"
            type="number"
            label="Max amount"
            value={max ?? ""}
            onChange={(e) =>
              onChange([
                min,
                e.target.value === "" ? undefined : Number(e.target.value),
              ])
            }
          />
        </Box>
      );
    }
    case "date": {
      return (
        <TextField
          size="small"
          type="date"
          label="Date"
          InputLabelProps={{ shrink: true }}
          value={(condition.value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    }
    case "dateRange": {
      const [start, end] = (condition.value as string[]) || [];
      return (
        <Box sx={{ display: "flex", gap: 1 }}>
          <TextField
            size="small"
            type="date"
            label="Start"
            InputLabelProps={{ shrink: true }}
            value={start ?? ""}
            onChange={(e) => {
              onChange([e.target.value, end]);
            }}
          />
          <TextField
            size="small"
            type="date"
            label="End"
            InputLabelProps={{ shrink: true }}
            value={end ?? ""}
            onChange={(e) => {
              onChange([start, e.target.value]);
            }}
          />
        </Box>
      );
    }
    case "boolean": {
      return (
        <FormControlLabel
          control={
            <Checkbox
              checked={Boolean(condition.value)}
              onChange={(e) => onChange(e.target.checked)}
            />
          }
          label="True"
        />
      );
    }
    case "singleSelect": {
      const options = field?.options ?? [];
      return (
        <FormControl size="small" sx={{ minWidth: 160 }}>
          <InputLabel id="value-select-label">Value</InputLabel>
          <Select
            labelId="value-select-label"
            label="Value"
            value={(condition.value as string) ?? ""}
            onChange={(e) => onChange(e.target.value)}
          >
            {options.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>
                {opt.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      );
    }
    case "multiSelect": {
      const options = field?.options ?? [];
      const selected = (condition.value as string[]) ?? [];
      return (
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel id="multi-value-select-label">Values</InputLabel>
          <Select
            labelId="multi-value-select-label"
            multiple
            label="Values"
            value={selected}
            onChange={(e) => onChange(e.target.value as string[])}
            renderValue={(vals) => (vals as string[]).join(", ")}
          >
            {options.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>
                <Checkbox checked={selected.includes(opt.value)} />
                {opt.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      );
    }
    case "array": {
      // For array filters we let user pick from all distinct skill values
      const allValues =
        allEmployees
          ?.flatMap((e) => (Array.isArray(e.skills) ? e.skills : []))
          .filter(Boolean) ?? [];
      const uniqueValues = Array.from(new Set(allValues)).sort();
      const selected = (condition.value as string[]) ?? [];
      return (
        <FormControl size="small" sx={{ minWidth: 220 }}>
          <InputLabel id="array-value-select-label">Values</InputLabel>
          <Select
            labelId="array-value-select-label"
            multiple
            label="Values"
            value={selected}
            onChange={(e) => onChange(e.target.value as string[])}
            renderValue={(vals) => (vals as string[]).join(", ")}
          >
            {uniqueValues.map((val) => (
              <MenuItem key={val} value={val}>
                <Checkbox checked={selected.includes(val)} />
                {val}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      );
    }
    case "none":
    default:
      return null;
  }
}

export function FilterRow({
  condition,
  fields,
  operators,
  onChange,
  onRemove,
  allEmployees,
}: FilterRowProps) {
  const selectedField = fields.find((f) => f.id === condition.fieldId) ?? null;
  const selectedOperator =
    operators.find((op) => op.id === condition.operatorId) ?? null;

  const availableOperators = useMemo(
    () => (selectedField ? operators : []),
    [selectedField, operators],
  );

  const handleFieldChange = (fieldId: string) => {
    const field = fields.find((f) => f.id === fieldId) ?? null;
    onChange({
      ...condition,
      fieldId,
      operatorId: null,
      value: field?.type === "boolean" ? false : "",
    });
  };

  const handleOperatorChange = (operatorId: string) => {
    onChange({
      ...condition,
      operatorId: operatorId as FilterCondition["operatorId"],
    });
  };

  const valueInputKind: ValueInputKind = selectedOperator?.valueInput ?? "none";

  return (
    <Box
      sx={{
        display: "flex",
        gap: 2,
        alignItems: "center",
        width: "100%",
      }}
    >
      <FormControl size="small" sx={{ minWidth: 180 }}>
        <InputLabel id="field-select-label">Field</InputLabel>
        <Select
          labelId="field-select-label"
          label="Field"
          value={selectedField?.id ?? ""}
          onChange={(e) => handleFieldChange(e.target.value)}
        >
          {fields.map((field) => (
            <MenuItem key={field.id} value={field.id}>
              {field.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <FormControl size="small" sx={{ minWidth: 180 }}>
        <InputLabel id="operator-select-label">Operator</InputLabel>
        <Select
          labelId="operator-select-label"
          label="Operator"
          disabled={!selectedField}
          value={selectedOperator?.id ?? ""}
          onChange={(e) => handleOperatorChange(e.target.value)}
        >
          {availableOperators.map((op) => (
            <MenuItem key={op.id} value={op.id}>
              {op.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <Box sx={{ flex: 1 }}>
        {renderValueInput(
          valueInputKind,
          condition,
          (value) => onChange({ ...condition, value }),
          selectedField ?? undefined,
          allEmployees,
        )}
      </Box>

      <IconButton
        aria-label="Remove filter"
        color="error"
        onClick={onRemove}
        size="small"
      >
        <Trash2 size={18} />
      </IconButton>
    </Box>
  );
}

export default FilterRow;
