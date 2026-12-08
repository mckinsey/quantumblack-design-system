import { act, cleanup, render, screen } from '@testing-library/react';
import { Activity, StrictMode, createRef, useState } from 'react';
import { afterEach, describe, expect, it } from 'vitest';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

afterEach(() => {
  cleanup();
});

const overlays: Record<
  string,
  { content: string; node: () => React.ReactNode }
> = {
  popover: {
    content: 'Popover content',
    node: () => (
      <Popover defaultOpen>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent>Popover content</PopoverContent>
      </Popover>
    ),
  },
  'dropdown-menu': {
    content: 'Menu item',
    node: () => (
      <DropdownMenu defaultOpen>
        <DropdownMenuTrigger>Open</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Menu item</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
  sheet: {
    content: 'Sheet content',
    node: () => (
      <Sheet defaultOpen>
        <SheetTrigger>Open</SheetTrigger>
        <SheetContent>
          <SheetTitle>Sheet content</SheetTitle>
          <SheetDescription>desc</SheetDescription>
        </SheetContent>
      </Sheet>
    ),
  },
  dialog: {
    content: 'Dialog content',
    node: () => (
      <Dialog defaultOpen>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>
          <DialogTitle>Dialog content</DialogTitle>
          <DialogDescription>desc</DialogDescription>
        </DialogContent>
      </Dialog>
    ),
  },
  tooltip: {
    content: 'Tooltip content',
    node: () => (
      <TooltipProvider>
        <Tooltip defaultOpen>
          <TooltipTrigger>Open</TooltipTrigger>
          <TooltipContent>Tooltip content</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    ),
  },
};

function Harness({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<'visible' | 'hidden'>('visible');
  return (
    <>
      <button
        type="button"
        onClick={() => setMode(m => (m === 'visible' ? 'hidden' : 'visible'))}>
        toggle panel
      </button>
      <Activity mode={mode}>{children}</Activity>
    </>
  );
}

const visibleText = (text: string) => {
  const el = screen.queryByText(text);
  if (!el?.isConnected) return false;
  for (let n: HTMLElement | null = el; n; n = n.parentElement) {
    if (getComputedStyle(n).display === 'none') return false;
  }
  return true;
};

const backdropVisible = () =>
  [...document.querySelectorAll('[data-slot$="-overlay"]')].some(el => {
    for (let n: Element | null = el; n; n = n.parentElement) {
      if (getComputedStyle(n).display === 'none') return false;
    }
    return true;
  });

describe.each(Object.entries(overlays))(
  '%s inside <Activity>',
  (_, { content, node }) => {
    it('leaves nothing on screen when the Activity is hidden', async () => {
      render(
        <StrictMode>
          <Harness>{node()}</Harness>
        </StrictMode>,
      );
      expect(await screen.findByText(content)).toBeTruthy();

      await act(async () => {
        screen.getByText('toggle panel').click();
      });
      await act(async () => {
        await Promise.resolve();
      });

      expect(visibleText(content)).toBe(false);
      expect(backdropVisible()).toBe(false);
    });

    it('is closed when the Activity is shown again', async () => {
      render(<Harness>{node()}</Harness>);
      expect(await screen.findByText(content)).toBeTruthy();
      const toggle = () =>
        act(async () => {
          screen.getByText('toggle panel').click();
        });
      await toggle();
      await toggle();
      await act(async () => {
        await new Promise(r => setTimeout(r, 50));
      });
      expect(visibleText(content)).toBe(false);
      expect(backdropVisible()).toBe(false);
    });

    it('stays open across re-renders and StrictMode double attach', async () => {
      const { rerender } = render(
        <StrictMode>
          <Harness>{node()}</Harness>
        </StrictMode>,
      );
      expect(await screen.findByText(content)).toBeTruthy();
      rerender(
        <StrictMode>
          <Harness>{node()}</Harness>
        </StrictMode>,
      );
      await act(async () => {
        await Promise.resolve();
      });
      expect(visibleText(content)).toBe(true);
    });
  },
);

describe('actionsRef passthrough', () => {
  it('still exposes Base UI actions to a consumer-supplied actionsRef', async () => {
    const actionsRef = createRef<{
      close: () => void;
      unmount: () => void;
    } | null>();
    render(
      <Popover defaultOpen actionsRef={actionsRef}>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent>Popover content</PopoverContent>
      </Popover>,
    );
    expect(await screen.findByText('Popover content')).toBeTruthy();
    expect(typeof actionsRef.current?.close).toBe('function');
  });
});
