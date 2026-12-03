// Table
export { default as Table } from './table/Table';
export { tableData } from './table/Table.data';
export type { TableColumn, TableSize, TableRowActions, TableRowAction, ParteScheda } from './table/Table';
export { allineamentoColonna, type AllineamentoColonna } from './table/allineamento';

// Table capabilities (Dati tecnici automatici per root — vedi ADR021/022)
export { TableCapabilitiesProvider, useTableCapabilities } from './table/TableCapabilities';
export type { TableCapabilities } from './table/TableCapabilities';

// TableLink
export { default as TableLink } from './table-link/TableLink';
export { tableLinkData } from './table-link/TableLink.data';
export type { TableLinkVariant } from './table-link/TableLink';

// StatCard
export { default as StatCard } from './stat-card/StatCard';
export { statCardData } from './stat-card/StatCard.data';
export type { StatCardProps } from './stat-card/StatCard';

// MonthCalendar (calendario mensile generico, ADR083)
export { default as MonthCalendar } from './month-calendar/MonthCalendar';
export { monthCalendarData } from './month-calendar/MonthCalendar.data';
export type { MonthCalendarProps, MonthCalendarDayInfo } from './month-calendar/MonthCalendar';
export {
  monthGrid,
  monthRange,
  monthTitle,
  dayTitle,
  addMonths,
  monthOf,
  isMonth,
  todayLocal,
} from './month-calendar/monthCalendar.utils';

// StatTile
export { default as StatTile } from './stat-tile/StatTile';
export { statTileData } from './stat-tile/StatTile.data';
export type { StatTileProps, StatTileTone } from './stat-tile/StatTile';
