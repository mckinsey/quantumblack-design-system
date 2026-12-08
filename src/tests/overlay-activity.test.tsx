import {
  act,
  cleanup,
  render,
  renderHook,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Activity, StrictMode, createRef, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from '@/components/ui/context-menu';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
import { usePopupActivityRef } from '@/hooks/use-close-on-activity-hide';

afterEach(() => {
  cleanup();
});

const overlays: Record<
  string,
  {
    content: string;
    node: () => React.ReactNode;
    reopen?: (user: ReturnType<typeof userEvent.setup>) => Promise<void>;
    /** Select keeps its popup mounted after closing in jsdom. */
    isClosed?: () => boolean;
  }
> = {
  select: {
    content: 'Option A',
    isClosed: () =>
      screen.getByRole('combobox').getAttribute('aria-expanded') === 'false',
    node: () => (
      <Select defaultOpen>
        <SelectTrigger>
          <SelectValue placeholder="Pick" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">Option A</SelectItem>
        </SelectContent>
      </Select>
    ),
    reopen: async user => {
      await user.click(screen.getByRole('combobox'));
    },
  },
  combobox: {
    content: 'Combo A',
    node: () => (
      <Combobox defaultOpen items={['Combo A']}>
        <ComboboxInput placeholder="Search" />
        <ComboboxContent>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    ),
    reopen: async user => {
      await user.click(screen.getByRole('combobox'));
    },
  },
  'context-menu': {
    content: 'Context item',
    node: () => (
      <ContextMenu defaultOpen>
        <ContextMenuTrigger>Open</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Context item</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    ),
    reopen: async user => {
      await user.pointer({
        keys: '[MouseRight]',
        target: screen.getByText('Open'),
      });
    },
  },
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

// Backdrops sit in a portal wrapper that is already hidden in jsdom, so check
// that the backdrop node itself was hidden by the hook.
const backdropsHiddenByHook = () =>
  [...document.querySelectorAll<HTMLElement>('[data-slot$="-overlay"]')].every(
    el => el.style.display === 'none',
  );

describe.each(Object.entries(overlays))(
  '%s inside <Activity>',
  (name, { content, node, reopen, isClosed }) => {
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
      expect(backdropsHiddenByHook()).toBe(true);
    });

    it('is closed when the Activity is shown again and can be reopened', async () => {
      const user = userEvent.setup();
      render(<Harness>{node()}</Harness>);
      expect(await screen.findByText(content)).toBeTruthy();
      const toggle = () =>
        act(async () => {
          screen.getByText('toggle panel').click();
        });
      await toggle();
      await toggle();

      // The root really closed: the popup and any backdrop are removed.
      if (isClosed) {
        await waitFor(() => expect(isClosed()).toBe(true));
      } else {
        await waitFor(() => expect(screen.queryByText(content)).toBeNull());
        expect(document.querySelector('[data-slot$="-overlay"]')).toBeNull();
      }

      // And it is usable again through its trigger.
      if (reopen) await reopen(user);
      else if (name === 'tooltip') await user.hover(screen.getByText('Open'));
      else await user.click(screen.getByText('Open'));
      if (isClosed) {
        await waitFor(() => expect(isClosed()).toBe(false));
      }
      await waitFor(() => expect(visibleText(content)).toBe(true));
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

describe('controlled overlay that stays open', () => {
  it('is visible again when the Activity is shown', async () => {
    render(
      <Harness>
        <Popover open onOpenChange={() => {}}>
          <PopoverTrigger>Open</PopoverTrigger>
          <PopoverContent>Popover content</PopoverContent>
        </Popover>
      </Harness>,
    );
    expect(await screen.findByText('Popover content')).toBeTruthy();
    const toggle = () =>
      act(async () => {
        screen.getByText('toggle panel').click();
      });
    await toggle();
    expect(visibleText('Popover content')).toBe(false);
    await toggle();
    await waitFor(() => expect(visibleText('Popover content')).toBe(true));
  });
});

describe('consumer ref cleanup', () => {
  it.each(['null call', 'returned cleanup'])(
    "runs the consumer's ref cleanup exactly once via %s",
    mode => {
      const userCleanup = vi.fn();
      const userRef = vi.fn(() => userCleanup);
      const { result } = renderHook(() =>
        usePopupActivityRef<HTMLDivElement>(userRef),
      );
      const node = document.createElement('div');
      document.body.appendChild(node);

      const detach = result.current(node) as () => void;
      expect(userRef).toHaveBeenCalledWith(node);

      if (mode === 'null call') {
        result.current(null);
        detach();
      } else {
        detach();
        result.current(null);
      }
      expect(userCleanup).toHaveBeenCalledTimes(1);
      expect(userRef).toHaveBeenCalledTimes(1);
      node.remove();
    },
  );
  it('stays hidden when hidden again before the restore timer fires', async () => {
    render(
      <Harness>
        <Popover open onOpenChange={() => {}}>
          <PopoverTrigger>Open</PopoverTrigger>
          <PopoverContent>Popover content</PopoverContent>
        </Popover>
      </Harness>,
    );
    expect(await screen.findByText('Popover content')).toBeTruthy();
    const toggle = () =>
      act(async () => {
        screen.getByText('toggle panel').click();
      });
    await toggle(); // hide
    await toggle(); // show: starts the restore timer
    await toggle(); // hide again before it fires
    await act(async () => {
      await new Promise(r => setTimeout(r, 250));
    });
    const popup = document.querySelector<HTMLElement>(
      '[data-slot=popover-content]',
    );
    expect(popup?.style.display).toBe('none');
    expect(visibleText('Popover content')).toBe(false);
  });
});

describe('uncontrolled Select and Combobox honour cancel()', () => {
  it('does not open when the consumer cancels onOpenChange', async () => {
    const user = userEvent.setup();
    render(
      <Select
        onOpenChange={(_open, details) => {
          details.cancel();
        }}>
        <SelectTrigger>
          <SelectValue placeholder="Pick" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">Option A</SelectItem>
        </SelectContent>
      </Select>,
    );
    await user.click(screen.getByRole('combobox'));
    await act(async () => {
      await new Promise(r => setTimeout(r, 100));
    });
    expect(screen.getByRole('combobox').getAttribute('aria-expanded')).toBe(
      'false',
    );
  });
});
