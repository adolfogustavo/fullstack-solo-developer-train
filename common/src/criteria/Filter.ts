import type { FilterOperator } from './FilterOperator';

export type Filter = {
  field: string;
  operator: FilterOperator;
  value: string;
};
