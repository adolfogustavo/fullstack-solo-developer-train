import { Maybe } from '../Maybe';

export type OrderType = 'ASC' | 'DESC' | 'NONE';

export type Order = {
  orderBy: Maybe<string>;
  orderType: OrderType;
};
