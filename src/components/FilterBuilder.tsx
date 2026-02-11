import { Box, Button, Stack, Typography } from "@mui/material";
import { PlusCircle } from "lucide-react";
import { nanoid } from "nanoid/non-secure";
import type {
  FieldDefinition,
  FilterCondition,
  OperatorDefinition,
} from "../types/filters";
import type { Employee } from "../types/employee";
import { FilterRow } from "./FilterRow";

export interface FilterBuilderProps {
  fields: FieldDefinition[];
  operatorsByFieldType: Record<string, OperatorDefinition[]>;
  conditions: FilterCondition[];
  onChange: (conditions: FilterCondition[]) => void;
  allEmployees: Employee[];
}

export function FilterBuilder({
  fields,
  operatorsByFieldType,
  conditions,
  onChange,
  allEmployees,
}: FilterBuilderProps) {
  const addCondition = () => {
    const firstField = fields[0];
    const defaultOperators =
      (firstField && operatorsByFieldType[firstField.type]) ?? [];
    const firstOperator = defaultOperators[0] ?? null;

    const newCondition: FilterCondition = {
      id: nanoid(),
      fieldId: firstField?.id ?? "",
      operatorId: firstOperator?.id ?? null,
      value:
        firstField?.type === "boolean"
          ? false
          : firstField?.type === "number" || firstField?.type === "amount"
            ? 0
            : "",
    };

    onChange([...conditions, newCondition]);
  };

  const updateCondition = (id: string, updated: FilterCondition) => {
    onChange(conditions.map((c) => (c.id === id ? updated : c)));
  };

  const removeCondition = (id: string) => {
    onChange(conditions.filter((c) => c.id !== id));
  };

  const clearAll = () => {
    onChange([]);
  };

  return (
    <Box className="filters-panel">
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        mb={1}
      >
        <Typography variant="h6">Filters</Typography>
        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            size="small"
            onClick={clearAll}
            disabled={conditions.length === 0}
          >
            Clear all
          </Button>
          <Button
            variant="contained"
            size="small"
            startIcon={<PlusCircle size={18} />}
            onClick={addCondition}
          >
            Add filter
          </Button>
        </Stack>
      </Stack>

      {conditions.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          No filters applied. Add a filter to start narrowing results.
        </Typography>
      ) : (
        <Stack spacing={1.5}>
          {conditions.map((condition) => {
            const field = fields.find((f) => f.id === condition.fieldId);
            const fieldType = field?.type;
            const operatorsForField: OperatorDefinition[] =
              (fieldType && operatorsByFieldType[fieldType]) ?? [];
            return (
              <FilterRow
                key={condition.id}
                condition={condition}
                fields={fields}
                operators={operatorsForField}
                onChange={(updated) => updateCondition(condition.id, updated)}
                onRemove={() => removeCondition(condition.id)}
                allEmployees={allEmployees}
              />
            );
          })}
        </Stack>
      )}
    </Box>
  );
}

export default FilterBuilder;
