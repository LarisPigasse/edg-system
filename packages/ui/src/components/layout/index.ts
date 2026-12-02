// Layout custom components
export { default as Header } from './custom/Header';
export { default as Footer } from './custom/Footer';
export { default as HeaderGroup } from './custom/HeaderGroup';
export { default as TitledSurface } from './custom/TitledSurface';
export { default as CenteredPage } from './custom/CenteredPage';
export { default as CenteredSection } from './custom/CenteredSection';
export { default as MainLayout } from './custom/MainLayout';
export { default as PageBackground } from './custom/PageBackground';
export { default as ScaleToFit } from './custom/ScaleToFit';

// Riquadri della home (ADR055)
export * from './home-tile';

// Riquadro delle pagine di dettaglio (da Vigilo, ADR117 fase 6)
export { Riquadro } from './riquadro/Riquadro';
export type { RiquadroProps } from './riquadro/Riquadro';

// Card
export { default as Card } from './card/Card';
export { cardData } from './card/Card.data';
export type { CardVariant, CardPadding } from './card/Card';

// Separator
export { default as Separator } from './separator/Separator';
export { separatorData } from './separator/Separator.data';
export type { SeparatorOrientation, SeparatorVariant } from './separator/Separator';

// Sheet
export { default as Sheet } from './sheet/Sheet';
export { sheetData } from './sheet/Sheet.data';
export type { SheetSide, SheetSize } from './sheet/Sheet';

// PageHeader
export { PageHeader } from './page-header/PageHeader';
export type {} from './page-header/PageHeader';
