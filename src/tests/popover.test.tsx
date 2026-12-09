import type * as BaseUiPopover from '@base-ui/react/popover';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { exampleComponentMaps } from '@/app/demo/[name]/index';
import { Renderer } from '@/app/demo/[name]/renderer';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverBody,
  PopoverContent,
  PopoverDescription,
  PopoverFooter,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover';

const positionerProps = vi.hoisted(() => ({
  current: undefined as { anchor?: unknown } | undefined,
}));

vi.mock('@base-ui/react/popover', async importOriginal => {
  const actual = await importOriginal<typeof BaseUiPopover>();
  const Positioner = React.forwardRef<
    HTMLDivElement,
    React.ComponentProps<typeof actual.Popover.Positioner>
  >((props, ref) => {
    positionerProps.current = props;

    return <actual.Popover.Positioner ref={ref} {...props} />;
  });

  Positioner.displayName = 'PositionerSpy';

  return { ...actual, Popover: { ...actual.Popover, Positioner } };
});

const componentName = 'popover';

afterEach(() => {
  cleanup();
});

describe(`${componentName} — all examples render`, () => {
  it.each(Object.entries(exampleComponentMaps[componentName]))(
    'renders "%s" without crashing',
    (_, Example) => {
      expect(() =>
        render(
          <Renderer>
            <Example />
          </Renderer>,
        ),
      ).not.toThrow();
    },
  );
});

describe(`${componentName} — structure & interaction`, () => {
  it('renders trigger and content slots when open', async () => {
    const user = userEvent.setup();

    render(
      <Popover>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent>Popover body</PopoverContent>
      </Popover>,
    );

    expect(
      document.querySelector('[data-slot="popover-trigger"]'),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Open' }));

    expect(
      document.querySelector('[data-slot="popover-content"]'),
    ).toBeInTheDocument();
  });

  it('supports render on the trigger', async () => {
    const user = userEvent.setup();

    render(
      <Popover>
        <PopoverTrigger render={<Button variant="outline" />}>
          Open popover
        </PopoverTrigger>
        <PopoverContent>Popover body</PopoverContent>
      </Popover>,
    );

    await user.click(screen.getByRole('button', { name: 'Open popover' }));
    expect(await screen.findByText('Popover body')).toBeInTheDocument();
  });

  it('passes the anchor prop through to the positioner', async () => {
    const user = userEvent.setup();
    const anchor = document.createElement('div');
    document.body.appendChild(anchor);

    render(
      <Popover>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent anchor={anchor}>Popover body</PopoverContent>
      </Popover>,
    );

    await user.click(screen.getByRole('button', { name: 'Open' }));
    expect(await screen.findByText('Popover body')).toBeInTheDocument();
    expect(positionerProps.current?.anchor).toBe(anchor);
    anchor.remove();
  });

  it('renders header, title, and description slots', async () => {
    const user = userEvent.setup();

    render(
      <Popover>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent>
          <PopoverHeader>
            <PopoverTitle>Title</PopoverTitle>
            <PopoverDescription>Description</PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>,
    );

    await user.click(screen.getByRole('button', { name: 'Open' }));

    expect(
      document.querySelector('[data-slot="popover-header"]'),
    ).toBeInTheDocument();
    expect(
      document.querySelector('[data-slot="popover-title"]'),
    ).toBeInTheDocument();
    expect(
      document.querySelector('[data-slot="popover-description"]'),
    ).toBeInTheDocument();
  });

  it('renders body and footer slots', async () => {
    const user = userEvent.setup();

    render(
      <Popover>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent>
          <PopoverBody>Body</PopoverBody>
          <PopoverFooter>Footer</PopoverFooter>
        </PopoverContent>
      </Popover>,
    );

    await user.click(screen.getByRole('button', { name: 'Open' }));

    expect(
      document.querySelector('[data-slot="popover-body"]'),
    ).toBeInTheDocument();
    expect(
      document.querySelector('[data-slot="popover-footer"]'),
    ).toBeInTheDocument();
  });
});
