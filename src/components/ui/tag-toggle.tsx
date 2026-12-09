'use client';

import { Toggle as TogglePrimitive } from '@base-ui/react/toggle';
import type { VariantProps } from 'class-variance-authority';

import {
  tagBaseStyles,
  tagSizeVariants,
  wrapTagText,
} from '@/components/ui/tag';
import { cn } from '@/lib/utils';

type TagToggleVariant = 'default' | 'outline';

type TagToggleSize = 'xs' | 'sm' | 'default' | 'lg';

const overlay = (state: string, token: string) =>
  `${state}:[background-image:linear-gradient(var(--color-stateslayer-overlay-${token}),var(--color-stateslayer-overlay-${token}))]`;

const disabledGradient = overlay('disabled', 'disabled');

const stateOverlays = [
  overlay('hover', 'hover'),
  `disabled:${overlay('hover', 'disabled')}!`,
  overlay('active', 'pressed'),
  `disabled:${overlay('active', 'disabled')}!`,
  disabledGradient,
];

/**
 * Padding follows content: symmetric by default (matches Tag), and
 * optically balanced when a leading icon (`data-slot="icon"`) is present.
 */
const withIcon = (padding: string) =>
  padding
    .split(' ')
    .map(c => `has-[>[data-slot=icon]]:${c}`)
    .join(' ');

const iconPadding = {
  rect: {
    xs: withIcon('pl-1 pr-2'),
    sm: withIcon('pl-1 pr-2'),
    default: withIcon('pl-1 pr-2'),
    lg: withIcon('pl-2 pr-2'),
  },
  pill: {
    xs: withIcon('pl-1 pr-2'),
    sm: withIcon('pl-2 pr-3'),
    default: withIcon('pl-2 pr-3'),
    lg: withIcon('pl-2 pr-3'),
  },
} as const;

function tagToggleClasses({
  variant = 'default',
  size = 'default',
  pill,
  className,
}: {
  variant?: TagToggleVariant;
  size?: TagToggleSize;
  pill?: VariantProps<typeof tagSizeVariants>['pill'];
  className?: string;
} = {}) {
  return cn(
    tagSizeVariants({ size, pill }),

    iconPadding[pill ? 'pill' : 'rect'][size],
    ...tagBaseStyles('disabled'),
    'cursor-pointer group',
    'disabled:text-fg-disabled',

    variant === 'default' && [
      'bg-fill-muted text-fg-primary',
      stateOverlays,
      'focus-visible:bg-fill-muted',
      'data-pressed:bg-fill-active data-pressed:text-fg-primary-inverse',
      'data-pressed:**:data-[slot=icon]:text-fill-active-inverse',
      'data-pressed:focus-visible:bg-fill-active',
    ],

    variant === 'outline' && [
      'border border-stroke-tertiary text-fg-primary',
      stateOverlays,
      'data-pressed:border-stroke-active!',
    ],

    className,
  );
}

function TagToggle({
  className,
  variant = 'default',
  size = 'default',
  pill,
  children,
  ...props
}: Omit<TogglePrimitive.Props, 'className'> & {
  className?: string;
  variant?: TagToggleVariant;
  size?: TagToggleSize;
  pill?: VariantProps<typeof tagSizeVariants>['pill'];
}) {
  return (
    <TogglePrimitive
      data-slot="tag-toggle"
      className={tagToggleClasses({ variant, size, pill, className })}
      {...props}>
      {wrapTagText(children, 'disabled')}
    </TogglePrimitive>
  );
}

export {
  TagToggle,
  tagToggleClasses,
  type TagToggleVariant,
  type TagToggleSize,
};
