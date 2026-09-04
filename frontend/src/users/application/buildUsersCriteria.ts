import { Maybe } from '@app/common/src/Maybe';
import { Criteria } from '@app/common/src/criteria/Criteria';
import type { Filter } from '@app/common/src/criteria/Filter';
import type { OrderType } from '@app/common/src/criteria/Order';
import { UserFilterField } from '@app/common/src/criteria/UserFilterField';

export interface UsersListParams {
  searchText: string;
  roleFilter: Maybe<string>;
  page: number;
  orderBy?: Maybe<string>;
  orderType?: OrderType;
}

export function buildUsersCriteria(params: UsersListParams): Criteria {
  const order = {
    orderBy: params.orderBy ?? Maybe.none<string>(),
    orderType: params.orderType ?? ('NONE' as OrderType),
  };
  return Criteria.create(buildFilters(params), order, params.page);
}

function buildFilters(params: UsersListParams): Filter[] {
  const filters: Filter[] = [];
  if (params.searchText.trim() !== '') {
    filters.push({ field: UserFilterField.Search, operator: 'CONTAINS', value: params.searchText });
  }
  if (params.roleFilter.isSome()) {
    filters.push({ field: UserFilterField.Role, operator: 'EQUAL', value: params.roleFilter.getOrThrow() });
  }
  return filters;
}
