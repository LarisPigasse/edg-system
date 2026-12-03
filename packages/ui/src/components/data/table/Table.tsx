// src/core/components/ui/Table.tsx
import React, { useState, useMemo } from 'react';
import type { ReactNode } from 'react';
import { cn } from '../../../utils/';
import useMediaQuery from '../../../hooks/useMediaQuery';
import { ActionMenu, EditAction, DeleteAction } from '../../actions';
import type { Action } from '../../actions';
import { X, ArrowUp, ArrowDown, ArrowUpDown, ChevronRight, Database } from '../../../utils/icons';
import TechnicalDetailsModal from '../../ui/technical-details-modal/TechnicalDetailsModal';
import { useTableCapabilities } from './TableCapabilities';
import { INTESTAZIONE_ALLINEATA, TESTO_ALLINEATO, allineamentoColonna, type AllineamentoColonna } from './allineamento';
import type { Misura } from '../../../types';

export interface TableColumn<T> {
  header: string | (() => ReactNode);
  accessor: keyof T | ((item: T) => ReactNode);
  /** Renderer opzionale per la visualizzazione — usato quando accessor è una chiave stringa
   *  ma si vuole mostrare un valore formattato/styled diverso dal raw value.
   *  Il sorting avviene sul valore di accessor, la visualizzazione usa render. */
  render?: (item: T) => ReactNode;
  className?: string;
  /**
   * Allineamento della colonna, per i valori E per l'intestazione (regola
   * generale: l'intestazione segue i suoi valori, i numeri vanno a destra).
   * Se manca si ricava dalla className ('text-right', 'text-center'), poi a sinistra.
   */
  align?: AllineamentoColonna;
  sortable?: boolean;
  clickable?: boolean;
  onCellClick?: (item: T) => void;
  clickVariant?: 'primary' | 'secondary' | 'danger' | 'success';
  /**
   * Sul telefono (sotto md) la tabella diventa un elenco di schede se almeno
   * una colonna dichiara la sua parte: 'titolo' (in grassetto, in alto),
   * 'stato' (sotto il titolo, a tutta larghezza), 'riga' (sotto il titolo, più colonne sulla
   * stessa riga separate da ·), 'dettaglio' (intestazione e valore, su due
   * colonne), 'nascosta'. Le colonne senza parte sono dettagli. Senza
   * nessuna `scheda` la tabella resta tabella anche sul telefono; sul PC non
   * cambia mai niente.
   */
  scheda?: ParteScheda;
  /** Sulla scheda la colonna compare solo se è vero (es. niente "—" per un valore che manca) */
  inScheda?: (item: T) => boolean;
}

export type ParteScheda = 'titolo' | 'stato' | 'riga' | 'dettaglio' | 'nascosta';

/** Sotto questa larghezza le tabelle con le `scheda` diventano schede (md di Tailwind) */
const QUERY_SCHEDE = '(max-width: 767.98px)';


/**
 * Azione personalizzata di riga: l'icona è obbligatoria, perché le voci
 * predefinite del menu (Modifica, Elimina, Dati tecnici) ce l'hanno e un
 * menu ha icone su tutte le voci o su nessuna (vedi ActionMenu).
 */
export type TableRowAction = Action & { icon: React.ReactNode };

/** Configurazione azioni per ogni riga */
export interface TableRowActions<T> {
  /** Abilita colonna azioni */
  enabled: boolean;
  /** Posizione della colonna azioni */
  position?: 'start' | 'end';
  /** Header della colonna azioni */
  header?: string;
  /** Azioni personalizzate */
  actions?: (item: T) => TableRowAction[];
  /** Azioni predefinite */
  quickActions?: {
    /** Azione di modifica */
    edit?: {
      enabled: boolean;
      onEdit: (item: T) => void;
      canEdit?: (item: T) => boolean;
      showLabel?: boolean;
    };
    /** Azione di eliminazione */
    delete?: {
      enabled: boolean;
      onDelete: (item: T) => void;
      canDelete?: (item: T) => boolean;
      requireConfirmation?: boolean;
      getItemName?: (item: T) => string;
      showLabel?: boolean;
    };
    // Nota: l'azione "Dati tecnici" non si configura qui — è automatica su
    // ogni Table per l'utente root, vedi TableCapabilitiesProvider.
  };
  /** Modalità di visualizzazione */
  mode?: 'menu' | 'buttons' | 'mixed';
}

export type TableSize = Extract<Misura, 'xs' | 'sm' | 'md' | 'lg'>;

interface TableProps<T> {
  data: T[];
  columns: TableColumn<T>[];
  keyExtractor: (item: T) => string | number;
  isLoading?: boolean;
  emptyMessage?: string;
  className?: string;
  /** Densità: 'xs' = testo piccolo e padding ridotto, per tabelle con molte colonne (es. Logs) */
  size?: TableSize;
  /**
   * true = la tabella occupa esattamente la larghezza del contenitore, senza
   * scorrimento orizzontale: colonne a larghezza fissa (table-fixed, larghezze
   * dalle className delle colonne, es. 'w-32') e testo troppo lungo troncato
   * con i puntini (testo completo nel tooltip). Default false: larghezza
   * naturale con scorrimento orizzontale se serve.
   */
  fit?: boolean;
  striped?: boolean;
  hoverable?: boolean;
  /** Callback per click su intera riga */
  onRowClick?: (item: T) => void;
  /** Configurazione azioni riga */
  rowActions?: TableRowActions<T>;
  /** Riga di dettaglio opzionale sotto la riga, per pochi campi extra —
   *  alternativa più leggera di una modal quando i dati da mostrare sono pochi */
  expandable?: {
    render: (item: T) => ReactNode;
  };
}

// Sorting configuration
interface SortConfig<T> {
  key: keyof T | string;
  direction: 'asc' | 'desc';
}

/**
 * Componente Table con sorting client-side per il theme system EDG.
 * Supporta ordinamento su colonne con sortable=true.
 * Per tabelle enterprise con server-side sorting, usare TanStack Table.
 */
function Table<T>({
  data,
  columns,
  keyExtractor,
  isLoading = false,
  emptyMessage = 'Nessun dato disponibile',
  className = '',
  size = 'md',
  fit = false,
  striped = false,
  hoverable = true,
  onRowClick,
  rowActions,
  expandable,
}: TableProps<T>) {
  // 🔄 Sorting state
  const [sortConfig, setSortConfig] = useState<SortConfig<T> | null>(null);

  // 📂 Expanded rows state (solo se `expandable` è passato)
  const [expandedKeys, setExpandedKeys] = useState<Set<string | number>>(new Set());

  // 🔧 Riga selezionata per il modal "Dati tecnici" — stato e rendering del
  // modal restano interamente qui, nessuna pagina consumer deve occuparsene.
  const [technicalDetailsItem, setTechnicalDetailsItem] = useState<T | null>(null);

  // 🔑 "Dati tecnici" è sempre disponibile per root, su ogni Table, a
  // prescindere da quali altre azioni la pagina abbia configurato — vedi
  // TableCapabilitiesProvider (ADR021/022).
  const { isRoot } = useTableCapabilities();
  const showActionsColumn = Boolean(rowActions?.enabled) || isRoot;

  // 📱 Schede sul telefono: solo se la pagina le ha chieste (colonne con `scheda`)
  const telefono = useMediaQuery(QUERY_SCHEDE);
  const inSchede = telefono && columns.some(c => c.scheda);

  const toggleExpanded = (key: string | number) => {
    setExpandedKeys(prev => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  // 📏 Size variants con CSS custom properties
  const sizeClasses = {
    xs: 'text-xs',
    sm: 'text-sm',
    md: 'text-sm',
    lg: 'text-base',
  };

  const cellPaddingClasses = {
    xs: 'px-2 py-1.5',
    sm: 'px-3 py-2',
    md: 'px-4 py-3',
    lg: 'px-6 py-4',
  };

  const headerPaddingClasses = {
    xs: 'px-2 py-2',
    sm: 'px-3 py-3',
    md: 'px-4 py-3',
    lg: 'px-6 py-4',
  };

  // Menu azioni piccolo per le densità compatte
  const isCompact = size === 'xs' || size === 'sm';

  // Una riga per cella: con `fit` il testo in eccesso si tronca, altrimenti
  // la colonna si allarga (e la tabella scorre in orizzontale se serve)
  const cellTextClass = fit ? 'truncate' : 'whitespace-nowrap';

  /** Tooltip col testo completo, utile quando `fit` tronca una cella testuale */
  const cellTitle = (content: unknown): string | undefined =>
    fit && (typeof content === 'string' || typeof content === 'number') ? String(content) : undefined;

  // 📊 Sort data based on current config
  const sortedData = useMemo(() => {
    if (!sortConfig) return data;

    const sorted = [...data].sort((a, b) => {
      // Get column definition
      const column = columns.find(col => {
        if (typeof col.accessor === 'function') return false;
        return col.accessor === sortConfig.key;
      });

      if (!column || typeof column.accessor === 'function') return 0;

      const aValue = a[column.accessor];
      const bValue = b[column.accessor];

      // Handle null/undefined
      if (aValue == null && bValue == null) return 0;
      if (aValue == null) return 1;
      if (bValue == null) return -1;

      // Compare values
      let comparison = 0;
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        comparison = aValue.localeCompare(bValue);
      } else if (typeof aValue === 'number' && typeof bValue === 'number') {
        comparison = aValue - bValue;
      } else if (aValue instanceof Date && bValue instanceof Date) {
        comparison = aValue.getTime() - bValue.getTime();
      } else {
        // Fallback to string comparison
        comparison = String(aValue).localeCompare(String(bValue));
      }

      return sortConfig.direction === 'asc' ? comparison : -comparison;
    });

    return sorted;
  }, [data, sortConfig, columns]);

  // 📊 Prepare columns with actions
  const preparedColumns = React.useMemo(() => {
    const cols = [...columns];

    if (showActionsColumn) {
      const actionsColumn: TableColumn<T> = {
        header: rowActions?.header || 'Azioni',
        accessor: () => null, // Will be overridden in render
        className: 'w-20', // Fixed width for actions
      };

      if (rowActions?.position === 'start') {
        cols.unshift(actionsColumn);
      } else {
        cols.push(actionsColumn);
      }
    }

    return cols;
  }, [columns, rowActions, showActionsColumn]);

  // 🎯 Handle column header click for sorting
  const handleSort = (column: TableColumn<T>) => {
    if (!column.sortable || typeof column.accessor === 'function') return;

    const key = column.accessor as keyof T;

    setSortConfig(current => {
      // If clicking same column, toggle direction
      if (current && current.key === key) {
        return current.direction === 'asc' ? { key, direction: 'desc' } : null; // Third click removes sorting
      }
      // New column, start with ascending
      return { key, direction: 'asc' };
    });
  };

  // 🎨 Get sorting icon for column
  const getSortIcon = (column: TableColumn<T>) => {
    if (!column.sortable || typeof column.accessor === 'function') return null;

    const key = column.accessor as keyof T;
    const isActive = sortConfig?.key === key;

    if (!isActive) {
      return <ArrowUpDown className='w-4 h-4 text-text-placeholder' />;
    }

    return sortConfig.direction === 'asc' ? (
      <ArrowUp className='w-4 h-4 text-text-link' />
    ) : (
      <ArrowDown className='w-4 h-4 text-text-link' />
    );
  };

  // 🔄 Loading state
  if (isLoading) {
    return (
      <div className='p-8 text-center'>
        <div className='flex items-center justify-center space-x-2'>
          <div className='animate-spin rounded-full h-6 w-6 border-b-2 border-action-primary'></div>
          <span className='text-text-secondary'>Caricamento in corso...</span>
        </div>
      </div>
    );
  }

  // 📭 Empty state
  if (data.length === 0) {
    return (
      <div className='p-8 text-center flex flex-col items-center justify-center'>
        <X className='h-10 w-10 mb-4' strokeWidth={1.5} />
        <p className='text-text-secondary'>{emptyMessage}</p>
      </div>
    );
  }

  // 🎯 Row click handler
  const handleRowClick = (item: T) => {
    if (onRowClick) {
      onRowClick(item);
    }
  };

  // 🎨 Get clickable cell classes
  const getClickableCellClasses = (column: TableColumn<T>) => {
    if (!column.clickable) return '';

    const variantClasses = {
      primary: 'text-text-link hover:text-text-link-hover cursor-pointer',
      secondary: 'text-text-secondary hover:text-text-primary cursor-pointer',
      danger: 'text-text-danger hover:text-text-danger-hover cursor-pointer',
      success: 'text-text-success hover:text-text-success-hover cursor-pointer',
    };

    return cn(
      'transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 rounded-sm',
      variantClasses[column.clickVariant || 'primary']
    );
  };

  // 🛠️ Generate actions for row
  const generateRowActions = (item: T): Action[] => {
    const actions: Action[] = [];

    if (rowActions?.enabled) {
      // Custom actions first
      if (rowActions.actions) {
        actions.push(...rowActions.actions(item));
      }

      // Quick actions
      if (rowActions.quickActions?.edit?.enabled) {
        const editConfig = rowActions.quickActions.edit;
        const canEdit = editConfig.canEdit?.(item) ?? true;

        actions.push({
          id: 'edit',
          label: 'Modifica',
          onClick: () => editConfig.onEdit(item),
          disabled: !canEdit,
          variant: 'default',
        });
      }

      if (rowActions.quickActions?.delete?.enabled) {
        const deleteConfig = rowActions.quickActions.delete;
        const canDelete = deleteConfig.canDelete?.(item) ?? true;

        actions.push({
          id: 'delete',
          label: 'Elimina',
          onClick: () => {
            if (deleteConfig.requireConfirmation) {
              const itemName = deleteConfig.getItemName?.(item) || 'questo elemento';
              if (window.confirm(`Sei sicuro di voler eliminare ${itemName}?`)) {
                deleteConfig.onDelete(item);
              }
            } else {
              deleteConfig.onDelete(item);
            }
          },
          disabled: !canDelete,
          variant: 'danger',
          divider: rowActions.quickActions?.edit?.enabled, // Add divider if edit is also enabled
        });
      }
    }

    // "Dati tecnici": sempre presente per root, indipendentemente da quali
    // altre azioni la pagina abbia configurato — vedi TableCapabilitiesProvider.
    if (isRoot) {
      actions.push({
        id: 'technicalDetails',
        label: 'Dati tecnici',
        icon: <Database className='w-4 h-4' />,
        onClick: () => setTechnicalDetailsItem(item),
        variant: 'default',
        divider: actions.length > 0, // separata dalle azioni precedenti, se presenti
      });
    }

    return actions;
  };

  // 🎨 Render actions cell
  const renderActionsCell = (item: T) => {
    if (!showActionsColumn) return null;

    const actions = generateRowActions(item);
    if (actions.length === 0) return null;

    const mode = rowActions?.mode || 'menu';

    switch (mode) {
      case 'buttons': {
        // Modalità "solo pulsanti": nessun menu per azioni personalizzate,
        // ma "Dati tecnici" (root) resta garantita tramite un menu minimo.
        const technicalDetailsAction = actions.find(a => a.id === 'technicalDetails');

        return (
          <div className='flex items-center space-x-1'>
            {rowActions?.quickActions?.edit?.enabled && (
              <EditAction
                item={item}
                onEdit={rowActions.quickActions.edit.onEdit}
                canEdit={rowActions.quickActions.edit.canEdit}
                showLabel={rowActions.quickActions.edit.showLabel}
                size={size === 'sm' ? 'xs' : 'xs'}
              />
            )}
            {rowActions?.quickActions?.delete?.enabled && (
              <DeleteAction
                item={item}
                onDelete={rowActions.quickActions.delete.onDelete}
                canDelete={rowActions.quickActions.delete.canDelete}
                requireConfirmation={rowActions.quickActions.delete.requireConfirmation}
                getItemName={rowActions.quickActions.delete.getItemName}
                showLabel={rowActions.quickActions.delete.showLabel}
                size={size === 'sm' ? 'xs' : 'xs'}
              />
            )}
            {technicalDetailsAction && (
              <ActionMenu actions={[technicalDetailsAction]} size={isCompact ? 'sm' : 'md'} align='end' />
            )}
          </div>
        );
      }

      case 'mixed': {
        // Show primary actions as buttons, others (incluso "Dati tecnici") in menu
        const secondaryActions = actions.filter(a => !['edit', 'delete'].includes(a.id));

        return (
          <div className='flex items-center space-x-1'>
            {/* Render primary actions as individual buttons */}
            {rowActions?.quickActions?.edit?.enabled && (
              <EditAction
                item={item}
                onEdit={rowActions.quickActions.edit.onEdit}
                canEdit={rowActions.quickActions.edit.canEdit}
                showLabel={rowActions.quickActions.edit.showLabel}
                size={size === 'sm' ? 'xs' : 'xs'}
              />
            )}
            {rowActions?.quickActions?.delete?.enabled && (
              <DeleteAction
                item={item}
                onDelete={rowActions.quickActions.delete.onDelete}
                canDelete={rowActions.quickActions.delete.canDelete}
                requireConfirmation={rowActions.quickActions.delete.requireConfirmation}
                getItemName={rowActions.quickActions.delete.getItemName}
                showLabel={rowActions.quickActions.delete.showLabel}
                size={size === 'sm' ? 'xs' : 'xs'}
              />
            )}
            {/* Render secondary actions in menu */}
            {secondaryActions.length > 0 && (
              <ActionMenu actions={secondaryActions} size={isCompact ? 'sm' : 'md'} align='end' />
            )}
          </div>
        );
      }

      case 'menu':
      default:
        return <ActionMenu actions={actions} size={isCompact ? 'sm' : 'md'} align='end' />;
    }
  };

  // 📱 Le schede: stesse righe, stesso clic, stesso menu Azioni
  if (inSchede) {
    const valore = (c: TableColumn<T>, item: T): ReactNode =>
      typeof c.accessor === 'function' ? c.accessor(item) : c.render ? c.render(item) : (item[c.accessor] as ReactNode);
    const intestazione = (c: TableColumn<T>): ReactNode => (typeof c.header === 'function' ? c.header() : c.header);
    const di = (p: ParteScheda) => columns.filter(c => (c.scheda ?? 'dettaglio') === p);
    const [tuttiTitoli, tuttiStati, tutteRighe, tuttiDettagli] = [di('titolo'), di('stato'), di('riga'), di('dettaglio')];
    return (
      <>
        <ul className={cn('space-y-2', className)}>
          {sortedData.map(item => {
            const azioni = renderActionsCell(item);
            const qui = (cs: TableColumn<T>[]) => cs.filter(c => !c.inScheda || c.inScheda(item));
            const [titoli, stati, righe, dettagli] = [qui(tuttiTitoli), qui(tuttiStati), qui(tutteRighe), qui(tuttiDettagli)];
            return (
              <li
                key={keyExtractor(item)}
                onClick={() => handleRowClick(item)}
                onKeyDown={
                  onRowClick
                    ? e => {
                        if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                          e.preventDefault();
                          handleRowClick(item);
                        }
                      }
                    : undefined
                }
                role={onRowClick ? 'button' : undefined}
                tabIndex={onRowClick ? 0 : undefined}
                className={cn(
                  'flex min-h-12 items-start gap-2 rounded-lg border border-border-default bg-bg-primary px-4 py-3 text-sm transition-colors',
                  onRowClick && 'cursor-pointer hover:bg-bg-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-action-primary'
                )}
              >
                <div className='min-w-0 flex-1 space-y-1'>
                  {/* il titolo va a capo anche se la cella della tabella lo tronca */}
                  {titoli.length > 0 && (
                    <div className='min-w-0 font-medium text-text-primary [&_*]:whitespace-normal'>
                      {titoli.map((c, i) => (
                        <React.Fragment key={i}>{valore(c, item)} </React.Fragment>
                      ))}
                    </div>
                  )}
                  {/* lo stato sotto il titolo, a tutta larghezza: un testo lungo va a capo invece di coprirlo */}
                  {stati.length > 0 && (
                    <div className='flex min-w-0 flex-wrap items-center gap-1.5 [&_*]:whitespace-normal'>
                      {stati.map((c, i) => (
                        <React.Fragment key={i}>{valore(c, item)}</React.Fragment>
                      ))}
                    </div>
                  )}
                  {righe.length > 0 && (
                    <div className='flex flex-wrap items-center gap-x-1.5 text-text-secondary'>
                      {righe.map((c, i) => (
                        <React.Fragment key={i}>
                          {i > 0 && <span aria-hidden='true'>·</span>}
                          <span className='min-w-0'>{valore(c, item)}</span>
                        </React.Fragment>
                      ))}
                    </div>
                  )}
                  {dettagli.length > 0 && (
                    <dl className='grid grid-cols-2 gap-x-4 gap-y-1 pt-1'>
                      {dettagli.map((c, i) => (
                        <div key={i} className='min-w-0'>
                          <dt className='text-xs text-text-secondary'>{intestazione(c)}</dt>
                          <dd className='break-words text-text-primary'>{valore(c, item)}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </div>
                {azioni && (
                  <div className='-mr-2 shrink-0' onClick={e => e.stopPropagation()}>
                    {azioni}
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        {isRoot && (
          <TechnicalDetailsModal
            isOpen={!!technicalDetailsItem}
            onClose={() => setTechnicalDetailsItem(null)}
            record={technicalDetailsItem as Record<string, unknown> | null}
          />
        )}
      </>
    );
  }

  return (
    <>
      <div className={cn(fit ? 'overflow-x-hidden' : 'overflow-x-auto', className)}>
        <table
          className={cn(
            fit ? 'w-full table-fixed' : 'min-w-full',
            'divide-y divide-border-default',
            sizeClasses[size]
          )}
        >
          {/* 📊 Table Header */}
          <thead className='bg-bg-info border-b border-blue-400'>
            <tr>
              {expandable && <th className={cn(headerPaddingClasses[size], 'w-10')}></th>}
              {preparedColumns.map((column, index) => (
                <th
                  key={index}
                  onClick={() => handleSort(column)}
                  className={cn(
                    headerPaddingClasses[size],
                    'text-xs font-medium text-text-secondary uppercase tracking-wider',
                    fit && 'truncate',
                    TESTO_ALLINEATO[allineamentoColonna(column)],
                    column.sortable && 'cursor-pointer hover:bg-bg-hover transition-colors',
                    column.className
                  )}
                >
                  {/* l'intestazione segue l'allineamento dei valori della colonna */}
                  <div className={cn('flex items-center gap-1', INTESTAZIONE_ALLINEATA[allineamentoColonna(column)])}>
                    <span>{typeof column.header === 'function' ? column.header() : column.header}</span>
                    {column.sortable && getSortIcon(column)}
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          {/* 📋 Table Body */}
          <tbody className='bg-bg-primary divide-y divide-border-default'>
            {sortedData.map((item, rowIndex) => {
              const key = keyExtractor(item);
              const isExpanded = expandable ? expandedKeys.has(key) : false;

              return (
                <React.Fragment key={key}>
                  <tr
                    onClick={() => handleRowClick(item)}
                    className={cn(
                      'transition-colors duration-200',
                      hoverable && 'hover:bg-bg-hover',
                      striped && rowIndex % 2 === 1 && 'bg-bg-secondary/30',
                      onRowClick && 'cursor-pointer'
                    )}
                  >
                    {expandable && (
                      <td
                        className={cn(cellPaddingClasses[size], cellTextClass)}
                        onClick={e => {
                          e.stopPropagation(); // Non attivare onRowClick
                          toggleExpanded(key);
                        }}
                      >
                        <ChevronRight
                          className={cn(
                            'w-4 h-4 text-text-secondary transition-transform duration-200 cursor-pointer',
                            isExpanded && 'rotate-90'
                          )}
                        />
                      </td>
                    )}

                    {preparedColumns.map((column, colIndex) => {
                      // Handle actions column
                      const isActionsColumn =
                        showActionsColumn &&
                        ((rowActions?.position === 'start' && colIndex === 0) ||
                          (rowActions?.position !== 'start' && colIndex === preparedColumns.length - 1));

                      if (isActionsColumn) {
                        return (
                          <td
                            key={colIndex}
                            // Mai troncata: contiene il pulsante del menu (larghezza fissa w-20)
                            className={cn(cellPaddingClasses[size], 'whitespace-nowrap', column.className)}
                            onClick={e => e.stopPropagation()} // Prevent row click
                          >
                            {renderActionsCell(item)}
                          </td>
                        );
                      }

                      // Handle regular columns
                      const cellContent =
                        typeof column.accessor === 'function'
                          ? column.accessor(item)
                          : column.render
                            ? column.render(item)
                            : item[column.accessor];

                      const isClickableCell = column.clickable;

                      return (
                        <td
                          key={colIndex}
                          onClick={
                            isClickableCell
                              ? e => {
                                  e.stopPropagation(); // Prevent row click
                                  if (column.onCellClick) {
                                    column.onCellClick(item);
                                  }
                                }
                              : undefined
                          }
                          title={cellTitle(cellContent)}
                          className={cn(
                            cellPaddingClasses[size],
                            cellTextClass,
                            'text-text-primary',
                            TESTO_ALLINEATO[allineamentoColonna(column)],
                            getClickableCellClasses(column),
                            column.className
                          )}
                        >
                          {cellContent as ReactNode}
                        </td>
                      );
                    })}
                  </tr>

                  {expandable && isExpanded && (
                    <tr className='bg-bg-secondary/30'>
                      <td colSpan={preparedColumns.length + 1} className={cellPaddingClasses[size]}>
                        {expandable.render(item)}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {isRoot && (
        <TechnicalDetailsModal
          isOpen={!!technicalDetailsItem}
          onClose={() => setTechnicalDetailsItem(null)}
          record={technicalDetailsItem as Record<string, unknown> | null}
        />
      )}
    </>
  );
}

export default Table;
