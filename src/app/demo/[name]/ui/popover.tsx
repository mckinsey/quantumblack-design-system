'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Checkbox } from '@/components/ui/checkbox';
import { Icon } from '@/components/ui/icon';
import { IconShell } from '@/components/ui/icon-shell';
import { Input } from '@/components/ui/input';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group';
import { Label } from '@/components/ui/label';
import {
  Popover,
  PopoverBody,
  PopoverContent,
  PopoverDescription,
  PopoverFooter,
  PopoverHeader,
  PopoverMedia,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemText,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';

function FieldRow({
  id,
  label,
  defaultValue,
}: {
  id: string;
  label: string;
  defaultValue: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <Label htmlFor={id} className="w-[118px] shrink-0">
        {label}
      </Label>
      <Input id={id} defaultValue={defaultValue} size="sm" className="flex-1" />
    </div>
  );
}

function SearchField({
  id,
  placeholder = 'Search…',
}: {
  id: string;
  placeholder?: string;
}) {
  return (
    <InputGroup size="sm" className="w-full">
      <InputGroupAddon align="inline-start">
        <IconShell size="sm" variant="secondary">
          <Icon icon="search" />
        </IconShell>
      </InputGroupAddon>
      <InputGroupInput id={id} placeholder={placeholder} />
    </InputGroup>
  );
}

function FilterOption({
  id,
  label,
  count,
  defaultChecked,
}: {
  id: string;
  label: string;
  count: number;
  defaultChecked?: boolean;
}) {
  return (
    <label
      htmlFor={id}
      className="flex h-9 w-full cursor-pointer items-center gap-2 px-1">
      <Checkbox id={id} defaultChecked={defaultChecked} />
      <span className="paragraph-regular-primary text-fg-primary min-w-0 flex-1 truncate">
        {label}
      </span>
      <span className="label-regular-primary text-fg-secondary tabular-nums">
        {count}
      </span>
    </label>
  );
}

function ViewOption({
  id,
  label,
  defaultChecked,
}: {
  id: string;
  label: string;
  defaultChecked?: boolean;
}) {
  return (
    <label
      htmlFor={id}
      className="flex h-9 w-full cursor-pointer items-center gap-2 px-1">
      <Checkbox id={id} defaultChecked={defaultChecked} />
      <span className="paragraph-regular-primary text-fg-primary">{label}</span>
    </label>
  );
}

function CompactSelect({
  id,
  label,
  items,
  defaultValue,
  className,
}: {
  id: string;
  label: string;
  items: { value: string; label: string }[];
  defaultValue: string;
  className?: string;
}) {
  return (
    <Select size="sm" items={items} defaultValue={defaultValue}>
      <SelectTrigger id={id} aria-label={label} className={className}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map(item => (
          <SelectItem key={item.value} value={item.value}>
            <SelectItemText>{item.label}</SelectItemText>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function PopoverBasic() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>
        Last run
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[256px]">
        <PopoverHeader className="gap-1 pt-4">
          <PopoverTitle className="paragraph-small-emphasised">
            Pipeline run #12334
          </PopoverTitle>
          <PopoverDescription className="label-regular-primary">
            Succeeded in 5 min 14 s
          </PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  );
}

export function PopoverForm() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>
        Chart size
      </PopoverTrigger>
      <PopoverContent align="start">
        <PopoverHeader>
          <PopoverTitle>Dimensions</PopoverTitle>
          <PopoverDescription>
            Set width, height, and padding for the chart canvas.
          </PopoverDescription>
          <Separator className="bg-stroke-divider" />
        </PopoverHeader>
        <PopoverBody className="gap-4">
          <FieldRow
            id="popover-form-width"
            label="Width"
            defaultValue="1080px"
          />
          <FieldRow
            id="popover-form-height"
            label="Height"
            defaultValue="720px"
          />
          <FieldRow
            id="popover-form-padding"
            label="Padding"
            defaultValue="24px"
          />
        </PopoverBody>
        <PopoverFooter>
          <Button size="sm">Apply</Button>
          <Button variant="outline" size="sm">
            Cancel
          </Button>
        </PopoverFooter>
      </PopoverContent>
    </Popover>
  );
}

export function PopoverMediaPreview() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>
        Template preview
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[320px]">
        <PopoverMedia className="aspect-video">
          <img
            src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=640&q=80"
            alt=""
          />
        </PopoverMedia>
        <PopoverHeader>
          <PopoverTitle>Churn analysis</PopoverTitle>
          <PopoverDescription>
            Spot retention risk across cohorts with a ready-made dashboard.
          </PopoverDescription>
        </PopoverHeader>
        <PopoverFooter className="pt-6">
          <Button size="sm">Use template</Button>
          <Button variant="outline" size="sm">
            Learn more
            <IconShell size="sm">
              <Icon icon="open_in_new" />
            </IconShell>
          </Button>
        </PopoverFooter>
      </PopoverContent>
    </Popover>
  );
}

export function PopoverControls() {
  const [opacity, setOpacity] = useState([33]);

  return (
    <div className="flex justify-end">
      <Popover>
        <PopoverTrigger
          render={
            <Button
              variant="outline"
              size="icon"
              aria-label="Display settings"
            />
          }>
          <IconShell size="sm">
            <Icon icon="settings" />
          </IconShell>
        </PopoverTrigger>
        <PopoverContent align="end">
          <PopoverHeader>
            <PopoverTitle>Display settings</PopoverTitle>
            <PopoverDescription>
              Tune overlays for the active chart.
            </PopoverDescription>
            <Separator className="bg-stroke-divider" />
          </PopoverHeader>
          <PopoverBody>
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="popover-gridlines">Show gridlines</Label>
              <Switch id="popover-gridlines" defaultChecked />
            </div>
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="popover-labels">Show data labels</Label>
              <Switch id="popover-labels" />
            </div>
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="popover-opacity">Point opacity</Label>
                <span className="label-regular-primary text-fg-primary">
                  {opacity[0]}%
                </span>
              </div>
              <Slider
                id="popover-opacity"
                value={opacity}
                onValueChange={setOpacity}
                max={100}
                step={1}
                showStepLabels={false}
              />
            </div>
          </PopoverBody>
          <PopoverFooter>
            <Button size="sm">Apply</Button>
            <Button variant="outline" size="sm">
              Cancel
            </Button>
          </PopoverFooter>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export function PopoverNavigation() {
  return (
    <div className="flex items-end pt-48">
      <Popover>
        <PopoverTrigger render={<Button variant="outline" />}>
          <IconShell size="sm">
            <Icon icon="database" />
          </IconShell>
          Connect source
        </PopoverTrigger>
        <PopoverContent align="start" side="top">
          <PopoverHeader>
            <PopoverTitle>Connect a data source</PopoverTitle>
            <PopoverDescription>
              Pick a warehouse or upload a file to start the guided tour.
            </PopoverDescription>
            <Separator className="bg-stroke-divider" />
          </PopoverHeader>
          <PopoverFooter className="justify-between">
            <span className="label-regular-primary text-fg-secondary">
              1 of 4
            </span>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon-sm"
                aria-label="Previous step"
                disabled>
                <IconShell size="sm">
                  <Icon icon="chevron_left" />
                </IconShell>
              </Button>
              <Button variant="outline" size="icon-sm" aria-label="Next step">
                <IconShell size="sm">
                  <Icon icon="chevron_right" />
                </IconShell>
              </Button>
            </div>
          </PopoverFooter>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export function PopoverFacetedFilter() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" size="sm" />}>
        <IconShell size="sm">
          <Icon icon="filter_list" />
        </IconShell>
        Status
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[256px]">
        <PopoverBody className="gap-3 pt-4">
          <SearchField id="popover-status-search" />
          <div className="flex flex-col">
            <FilterOption id="status-todo" label="Todo" count={12} />
            <FilterOption
              id="status-progress"
              label="In Progress"
              count={8}
              defaultChecked
            />
            <FilterOption id="status-done" label="Done" count={24} />
            <FilterOption id="status-canceled" label="Canceled" count={3} />
          </div>
          <Separator className="bg-stroke-divider" />
        </PopoverBody>
        <PopoverFooter className="pt-4">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start px-0">
            Clear filters
          </Button>
        </PopoverFooter>
      </PopoverContent>
    </Popover>
  );
}

export function PopoverRangeFilter() {
  const [range, setRange] = useState([5, 19]);

  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" size="sm" />}>
        <IconShell size="sm">
          <Icon icon="filter_list" />
        </IconShell>
        Est. Hours
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[256px]">
        <PopoverHeader className="gap-0 pt-4">
          <PopoverTitle className="paragraph-small-emphasised">
            Est. Hours
          </PopoverTitle>
        </PopoverHeader>
        <PopoverBody className="gap-4 pt-4">
          <div className="flex gap-2">
            <Input
              size="sm"
              aria-label="From"
              value={String(range[0])}
              onChange={e => {
                const next = Number(e.target.value);
                if (!Number.isNaN(next)) setRange([next, range[1]]);
              }}
            />
            <Input
              size="sm"
              aria-label="To"
              value={String(range[1])}
              onChange={e => {
                const next = Number(e.target.value);
                if (!Number.isNaN(next)) setRange([range[0], next]);
              }}
            />
          </div>
          <Slider
            value={range}
            onValueChange={setRange}
            min={1}
            max={24}
            step={1}
            showStepLabels
          />
        </PopoverBody>
        <PopoverFooter className="pt-4">
          <Button variant="ghost" size="sm" className="px-0">
            Clear
          </Button>
        </PopoverFooter>
      </PopoverContent>
    </Popover>
  );
}

export function PopoverDateFilter() {
  const [date, setDate] = useState<Date | undefined>(new Date());

  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" size="sm" />}>
        <IconShell size="sm">
          <Icon icon="calendar_today" />
        </IconShell>
        Created at
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto overflow-hidden p-0 pb-0">
        <Calendar mode="single" selected={date} onSelect={setDate} />
      </PopoverContent>
    </Popover>
  );
}

export function PopoverViewOptions() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" size="sm" />}>
        <IconShell size="sm">
          <Icon icon="view_column" />
        </IconShell>
        View
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[256px]">
        <PopoverBody className="gap-3 pt-4">
          <SearchField id="popover-view-search" />
          <div className="flex flex-col">
            <ViewOption id="view-title" label="Title" defaultChecked />
            <ViewOption id="view-status" label="Status" defaultChecked />
            <ViewOption id="view-priority" label="Priority" defaultChecked />
            <ViewOption id="view-hours" label="Est. Hours" />
            <ViewOption id="view-created" label="Created At" defaultChecked />
          </div>
        </PopoverBody>
      </PopoverContent>
    </Popover>
  );
}

const sortColumnItems = [
  { value: 'title', label: 'Title' },
  { value: 'status', label: 'Status' },
  { value: 'priority', label: 'Priority' },
];

const sortDirItems = [
  { value: 'asc', label: 'Asc' },
  { value: 'desc', label: 'Desc' },
];

export function PopoverSortList() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" size="sm" />}>
        <IconShell size="sm">
          <Icon icon="sort" />
        </IconShell>
        Sort
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[360px]">
        <PopoverHeader className="px-5">
          <PopoverTitle>Sort</PopoverTitle>
        </PopoverHeader>
        <PopoverBody className="gap-4 px-5">
          {[0, 1].map(i => (
            <div key={i} className="flex items-center gap-2">
              <CompactSelect
                id={`sort-col-${i}`}
                label={`Sort ${i + 1} column`}
                items={sortColumnItems}
                defaultValue={i === 0 ? 'title' : 'status'}
                className="w-36"
              />
              <CompactSelect
                id={`sort-dir-${i}`}
                label={`Sort ${i + 1} direction`}
                items={sortDirItems}
                defaultValue={i === 0 ? 'asc' : 'desc'}
                className="w-24"
              />
              <Button variant="ghost" size="icon-sm" aria-label="Remove sort">
                <IconShell size="sm">
                  <Icon icon="close" />
                </IconShell>
              </Button>
              <Button variant="ghost" size="icon-sm" aria-label="Reorder sort">
                <IconShell size="sm">
                  <Icon icon="drag_indicator" />
                </IconShell>
              </Button>
            </div>
          ))}
        </PopoverBody>
        <PopoverFooter className="px-5 pt-6">
          <Button size="sm">Add sort</Button>
          <Button variant="outline" size="sm">
            Reset sorts
          </Button>
        </PopoverFooter>
      </PopoverContent>
    </Popover>
  );
}

const filterColItems = [
  { value: 'title', label: 'Title' },
  { value: 'status', label: 'Status' },
];

const filterOpItems = [
  { value: 'contains', label: 'contains' },
  { value: 'equals', label: 'equals' },
];

export function PopoverFilterList() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" size="sm" />}>
        <IconShell size="sm">
          <Icon icon="filter_list" />
        </IconShell>
        Filter
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[592px]">
        <PopoverHeader className="px-5">
          <PopoverTitle>Filters</PopoverTitle>
        </PopoverHeader>
        <PopoverBody className="gap-4 px-5">
          {['Where', 'And'].map((join, i) => (
            <div key={join} className="flex items-center gap-2">
              <span className="label-regular-primary text-fg-secondary w-12 shrink-0">
                {join}
              </span>
              <CompactSelect
                id={`filter-col-${i}`}
                label={`Filter ${i + 1} column`}
                items={filterColItems}
                defaultValue={i === 0 ? 'title' : 'status'}
                className="w-32"
              />
              <CompactSelect
                id={`filter-op-${i}`}
                label={`Filter ${i + 1} operator`}
                items={filterOpItems}
                defaultValue="contains"
                className="w-28"
              />
              <Input
                size="sm"
                placeholder="Search…"
                defaultValue={i === 0 ? 'report' : 'Done'}
                className="w-[168px]"
              />
              <Button variant="ghost" size="icon-sm" aria-label="Remove filter">
                <IconShell size="sm">
                  <Icon icon="close" />
                </IconShell>
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Reorder filter">
                <IconShell size="sm">
                  <Icon icon="drag_indicator" />
                </IconShell>
              </Button>
            </div>
          ))}
        </PopoverBody>
        <PopoverFooter className="px-5 pt-6">
          <Button size="sm">Add filter</Button>
          <Button variant="outline" size="sm">
            Reset filters
          </Button>
        </PopoverFooter>
      </PopoverContent>
    </Popover>
  );
}

export function PopoverEmptyFilter() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" size="sm" />}>
        <IconShell size="sm">
          <Icon icon="filter_list" />
        </IconShell>
        Filter
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[360px]">
        <PopoverHeader className="px-5">
          <PopoverTitle>Filters</PopoverTitle>
          <PopoverDescription>No filters applied yet.</PopoverDescription>
        </PopoverHeader>
        <PopoverFooter className="px-5 pt-6">
          <Button size="sm">Add filter</Button>
        </PopoverFooter>
      </PopoverContent>
    </Popover>
  );
}

export function PopoverWidths() {
  const widths: { className?: string; label: string }[] = [
    { className: 'w-[256px]', label: 'sm' },
    { label: 'reg' },
    { className: 'w-[320px]', label: 'md' },
    { className: 'w-[360px]', label: 'lg' },
    { className: 'w-[592px]', label: 'xlg' },
  ];

  return (
    <div className="flex flex-wrap gap-3">
      {widths.map(({ className, label }) => (
        <Popover key={label}>
          <PopoverTrigger render={<Button variant="outline" size="sm" />}>
            {label}
          </PopoverTrigger>
          <PopoverContent className={className}>
            <PopoverHeader>
              <PopoverTitle>Popover title</PopoverTitle>
              <PopoverDescription>
                Width preset via className.
              </PopoverDescription>
            </PopoverHeader>
          </PopoverContent>
        </Popover>
      ))}
    </div>
  );
}

export function PopoverAlignment() {
  return (
    <div className="flex gap-4">
      {(['start', 'center', 'end'] as const).map(align => (
        <Popover key={align}>
          <PopoverTrigger render={<Button variant="outline" size="sm" />}>
            {align}
          </PopoverTrigger>
          <PopoverContent align={align} className="w-[256px]">
            <PopoverBody className="pt-4">
              <PopoverDescription>Aligned to {align}</PopoverDescription>
            </PopoverBody>
          </PopoverContent>
        </Popover>
      ))}
    </div>
  );
}

export const examples = [
  {
    name: 'PopoverBasic',
    title: 'Basic',
    description: 'Title and description only (sm).',
  },
  {
    name: 'PopoverForm',
    title: 'Form',
    description: 'Fields with Apply / Cancel.',
  },
  {
    name: 'PopoverMediaPreview',
    title: 'Media preview',
    description: 'Media, header, and actions (md).',
  },
  {
    name: 'PopoverControls',
    title: 'Controls',
    description: 'Switches and slider from an icon trigger.',
  },
  {
    name: 'PopoverNavigation',
    title: 'Navigation',
    description: 'Opens above with step footer.',
  },
  {
    name: 'PopoverFacetedFilter',
    title: 'Faceted filter',
    description: 'Search, checklist, clear action.',
  },
  {
    name: 'PopoverRangeFilter',
    title: 'Range filter',
    description: 'From / to inputs with range slider.',
  },
  {
    name: 'PopoverDateFilter',
    title: 'Date filter',
    description: 'Calendar inside the panel.',
  },
  {
    name: 'PopoverViewOptions',
    title: 'View options',
    description: 'Column visibility checklist.',
  },
  {
    name: 'PopoverSortList',
    title: 'Sort list',
    description: 'Sort rules (lg).',
  },
  {
    name: 'PopoverFilterList',
    title: 'Filter list',
    description: 'Filter rules (xlg).',
  },
  {
    name: 'PopoverEmptyFilter',
    title: 'Empty filter list',
    description: 'Empty state with Add filter.',
  },
  {
    name: 'PopoverWidths',
    title: 'Widths',
    description: 'Figma presets via className.',
  },
  {
    name: 'PopoverAlignment',
    title: 'Alignment',
    description: 'Positioner align variants.',
  },
];

export const popover = {
  name: 'popover',
  components: {
    Basic: <PopoverBasic />,
    Form: <PopoverForm />,
    MediaPreview: <PopoverMediaPreview />,
    Controls: <PopoverControls />,
    Navigation: <PopoverNavigation />,
    FacetedFilter: <PopoverFacetedFilter />,
    RangeFilter: <PopoverRangeFilter />,
    DateFilter: <PopoverDateFilter />,
    ViewOptions: <PopoverViewOptions />,
    SortList: <PopoverSortList />,
    FilterList: <PopoverFilterList />,
    EmptyFilter: <PopoverEmptyFilter />,
    Widths: <PopoverWidths />,
    Alignment: <PopoverAlignment />,
  },
};
