import type { Employee } from './employee';

export type FieldType =
  | 'text'
  | 'number'
  | 'date'
  | 'amount'
  | 'singleSelect'
  | 'multiSelect'
  | 'boolean'
  | 'array';

export type TextOperator =
  | 'text_equals'
  | 'text_contains'
  | 'text_starts_with'
  | 'text_ends_with'
  | 'text_not_contains'
  | 'text_regex';

export type NumberOperator =
  | 'number_equals'
  | 'number_not_equals'
  | 'number_gt'
  | 'number_gte'
  | 'number_lt'
  | 'number_lte'
  | 'number_between';

export type DateOperator =
  | 'date_before'
  | 'date_after'
  | 'date_between'
  | 'date_last_30_days';

export type BooleanOperator = 'bool_is';

export type ArrayOperator =
  | 'array_contains_any'
  | 'array_contains_all'
  | 'array_not_contains';

export type SingleSelectOperator = 'single_is' | 'single_is_not';
export type MultiSelectOperator = 'multi_in' | 'multi_not_in';

export type OperatorId =
  | TextOperator
  | NumberOperator
  | DateOperator
  | BooleanOperator
  | ArrayOperator
  | SingleSelectOperator
  | MultiSelectOperator;

export type ValueInputKind =
  | 'text'
  | 'number'
  | 'numberRange'
  | 'date'
  | 'dateRange'
  | 'amountRange'
  | 'singleSelect'
  | 'multiSelect'
  | 'boolean'
  | 'none'
  | 'array';

export interface OperatorDefinition {
  id: OperatorId;
  label: string;
  valueInput: ValueInputKind;
}

export interface FieldDefinition {
  id: string;
  label: string;
  type: FieldType;
  /**
   * Accessor to read the field value from an employee.
   * Allows support for nested fields without coupling to dot-notation logic in components.
   */
  accessor: (row: Employee) => unknown;
  /**
   * Optional options for select fields.
   */
  options?: { value: string; label: string }[];
}

export interface FilterCondition {
  id: string;
  fieldId: string | '';
  operatorId: OperatorId | '' | null;
  value: unknown;
}

export interface FiltersConfig {
  fields: FieldDefinition[];
  operatorsByFieldType: Record<FieldType, OperatorDefinition[]>;
}

