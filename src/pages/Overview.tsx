import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Icon } from '../components/Icon';
import { SectionHeader, SummaryStrip, CategoryBreakdown, EntryRow, EmptyState } from '../kit/pieces';
import { SpendTrend } from '../kit/SpendTrend';
import type { Currency, Entry } from '../lib/types';

interface OverviewPageProps {
  income: number;
  spent: number;
  byCategory: Record<string, number>;
  bySubcat: Record<string, Record<string, number>>;
  categories: string[];         // importance order (Settings)
  allEntries: Entry[];          // full history — charts compute their own ranges
  month: string;
  recent: Entry[];
  currency: Currency;
  onSeeAll: () => void;
  onDelete: (id: number) => void;
  onEdit: (entry: Entry) => void;
}

export function OverviewPage({ income, spent, byCategory, bySubcat, categories, allEntries, month, recent, currency, onSeeAll, onDelete, onEdit }: OverviewPageProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <SummaryStrip income={income} spent={spent} currency={currency} />

      <SpendTrend allEntries={allEntries} month={month} currency={currency} />

      <Card padding="md">
        <SectionHeader title="Where it went" right={<span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{Object.keys(byCategory).length} categories · your order</span>} />
        <CategoryBreakdown byCategory={byCategory} bySubcat={bySubcat} twoLevel total={spent} currency={currency} order={categories} />
      </Card>
      <Card padding="md">
        <SectionHeader title="Recent" right={<Button variant="ghost" size="sm" onClick={onSeeAll} trailingIcon={<Icon name="chevron-right" size={15} />}>See all</Button>} />
        {recent.length ? recent.map((e) => <EntryRow key={e.id} entry={e} onDelete={onDelete} onEdit={onEdit} currency={currency} />)
          : <EmptyState line="Nothing logged yet." hint="Tap Add to record your first entry." />}
      </Card>
    </div>
  );
}
