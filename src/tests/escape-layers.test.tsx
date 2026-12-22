import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { type ReactNode, StrictMode, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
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
  SelectItemText,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '@/components/ui/sheet';
import { Slider } from '@/components/ui/slider';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

afterEach(() => {
  cleanup();
});

const settle = () =>
  act(async () => {
    await new Promise(r => setTimeout(r, 300));
  });

const present = (text: string) => screen.queryByText(text) !== null;

const panels = {
  dialog: (children: ReactNode) => (
    <Dialog defaultOpen>
      <DialogContent>
        <DialogTitle>Panel</DialogTitle>
        <DialogDescription>desc</DialogDescription>
        <button type="button">Other</button>
        {children}
      </DialogContent>
    </Dialog>
  ),
  sheet: (children: ReactNode) => (
    <Sheet defaultOpen>
      <SheetContent>
        <SheetTitle>Panel</SheetTitle>
        <SheetDescription>desc</SheetDescription>
        <button type="button">Other</button>
        {children}
      </SheetContent>
    </Sheet>
  ),
};

describe.each(Object.entries(panels))('layer order inside a %s', (_, panel) => {
  it('closes a hover tooltip, then the open popover, then the panel', async () => {
    const user = userEvent.setup();
    render(
      <TooltipProvider>
        {panel(
          <>
            <Popover>
              <PopoverTrigger>Pop trigger</PopoverTrigger>
              <PopoverContent>Pop body</PopoverContent>
            </Popover>
            <Tooltip>
              <TooltipTrigger>Tip trigger</TooltipTrigger>
              <TooltipContent>Tip text</TooltipContent>
            </Tooltip>
          </>,
        )}
      </TooltipProvider>,
    );
    await screen.findByText('Panel');
    await settle();
    await user.click(screen.getByText('Pop trigger'));
    expect(await screen.findByText('Pop body')).toBeTruthy();
    await settle();
    await act(async () => {
      screen.getByText('Other').focus();
    });
    await user.hover(screen.getByText('Tip trigger'));
    expect(await screen.findByText('Tip text')).toBeTruthy();

    await user.keyboard('{Escape}');
    await settle();
    expect(present('Tip text')).toBe(false);
    expect(present('Pop body')).toBe(true);
    expect(present('Panel')).toBe(true);

    await user.keyboard('{Escape}');
    await settle();
    expect(present('Pop body')).toBe(false);
    expect(present('Panel')).toBe(true);

    await user.keyboard('{Escape}');
    await settle();
    expect(present('Panel')).toBe(false);
  });
});

describe('layer order', () => {
  it('a tooltip around a hover popover trigger does not let the dialog close first', async () => {
    const user = userEvent.setup();
    render(
      <TooltipProvider>
        {panels.dialog(
          <Popover>
            <Tooltip>
              <TooltipTrigger render={<PopoverTrigger openOnHover delay={0} />}>
                Pop trigger
              </TooltipTrigger>
              <TooltipContent>Tip text</TooltipContent>
            </Tooltip>
            <PopoverContent>Pop body</PopoverContent>
          </Popover>,
        )}
      </TooltipProvider>,
    );
    await screen.findByText('Panel');
    await settle();
    await act(async () => {
      screen.getByText('Other').focus();
    });
    await user.hover(screen.getByText('Pop trigger'));
    expect(await screen.findByText('Pop body')).toBeTruthy();
    await settle();

    for (
      let i = 0;
      i < 3 && (present('Pop body') || present('Tip text'));
      i++
    ) {
      await user.keyboard('{Escape}');
      await settle();
      expect(present('Panel')).toBe(true);
    }
    expect(present('Pop body')).toBe(false);
    expect(present('Tip text')).toBe(false);

    await user.keyboard('{Escape}');
    await settle();
    expect(present('Panel')).toBe(false);
  });

  it('a hover popover inside a popover closes before the outer one', async () => {
    const user = userEvent.setup();
    render(
      <Popover defaultOpen>
        <PopoverTrigger>Outer trigger</PopoverTrigger>
        <PopoverContent>
          <span>Outer body</span>
          <Popover>
            <PopoverTrigger openOnHover delay={0}>
              Inner trigger
            </PopoverTrigger>
            <PopoverContent>Inner body</PopoverContent>
          </Popover>
        </PopoverContent>
      </Popover>,
    );
    await screen.findByText('Outer body');
    await settle();
    await user.hover(screen.getByText('Inner trigger'));
    expect(await screen.findByText('Inner body')).toBeTruthy();
    await settle();

    await user.keyboard('{Escape}');
    await settle();
    expect(present('Inner body')).toBe(false);
    expect(present('Outer body')).toBe(true);

    await user.keyboard('{Escape}');
    await settle();
    expect(present('Outer body')).toBe(false);
  });
});

describe('layers opened after a lingering tooltip', () => {
  function Page({
    children,
  }: {
    children: (open: boolean, setOpen: (open: boolean) => void) => ReactNode;
  }) {
    const [open, setOpen] = useState(false);

    return (
      <TooltipProvider>
        <button type="button" onClick={() => setOpen(true)}>
          Open layer
        </button>
        <Tooltip>
          <TooltipTrigger>Tip trigger</TooltipTrigger>
          <TooltipContent>Tip text</TooltipContent>
        </Tooltip>
        {children(open, setOpen)}
      </TooltipProvider>
    );
  }

  async function openLayerKeepingTooltip(
    user: ReturnType<typeof userEvent.setup>,
  ) {
    await user.hover(screen.getByText('Tip trigger'));
    expect(await screen.findByText('Tip text')).toBeTruthy();
    await act(async () => {
      screen.getByText('Open layer').focus();
    });
    await user.keyboard('{Enter}');
    await settle();
    expect(present('Tip text')).toBe(true);
  }

  it('a dialog opened afterwards closes on the first Escape', async () => {
    const user = userEvent.setup();
    render(
      <Page>
        {(open, setOpen) => (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent>
              <DialogTitle>Panel</DialogTitle>
              <DialogDescription>desc</DialogDescription>
              <button type="button">Other</button>
            </DialogContent>
          </Dialog>
        )}
      </Page>,
    );
    await openLayerKeepingTooltip(user);
    expect(present('Panel')).toBe(true);

    await user.keyboard('{Escape}');
    await settle();
    expect(present('Panel')).toBe(false);
  });

  it('a menu opened afterwards closes on the first Escape', async () => {
    const user = userEvent.setup();
    render(
      <Page>
        {(open, setOpen) => (
          <DropdownMenu open={open} onOpenChange={setOpen}>
            <DropdownMenuTrigger>Menu trigger</DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>Menu item</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </Page>,
    );
    await openLayerKeepingTooltip(user);
    expect(present('Menu item')).toBe(true);

    await user.keyboard('{Escape}');
    await settle();
    expect(present('Menu item')).toBe(false);
  });

  it('a select opened afterwards closes first, then the tooltip, then the dialog', async () => {
    const user = userEvent.setup();
    render(
      <TooltipProvider>
        {panels.dialog(
          <>
            <Tooltip>
              <TooltipTrigger>Tip trigger</TooltipTrigger>
              <TooltipContent>Tip text</TooltipContent>
            </Tooltip>
            <Select
              items={[
                { value: 'a', label: 'Option A' },
                { value: 'b', label: 'Option B' },
              ]}
              defaultValue="a">
              <SelectTrigger aria-label="Choice">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="a">
                  <SelectItemText>Option A</SelectItemText>
                </SelectItem>
                <SelectItem value="b">
                  <SelectItemText>Option B</SelectItemText>
                </SelectItem>
              </SelectContent>
            </Select>
          </>,
        )}
      </TooltipProvider>,
    );
    await screen.findByText('Panel');
    await settle();
    await user.hover(screen.getByText('Tip trigger'));
    expect(await screen.findByText('Tip text')).toBeTruthy();
    const choice = screen.getByLabelText('Choice');
    await act(async () => {
      choice.focus();
    });
    await user.keyboard('{Enter}');
    await settle();
    expect(choice.getAttribute('aria-expanded')).toBe('true');
    expect(present('Tip text')).toBe(true);

    await user.keyboard('{Escape}');
    await settle();
    expect(choice.getAttribute('aria-expanded')).toBe('false');
    expect(present('Panel')).toBe(true);

    for (let i = 0; i < 2 && present('Tip text'); i++) {
      await user.keyboard('{Escape}');
      await settle();
      expect(present('Panel')).toBe(true);
    }
    expect(present('Tip text')).toBe(false);

    await user.keyboard('{Escape}');
    await settle();
    expect(present('Panel')).toBe(false);
  });
});

describe('stack hygiene', () => {
  it('a tooltip that unmounts while open does not hold Escape', async () => {
    const user = userEvent.setup();
    const ui = (showTip: boolean) =>
      panels.dialog(
        showTip ? (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>Tip trigger</TooltipTrigger>
              <TooltipContent>Tip text</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ) : null,
      );
    const { rerender } = render(ui(true));
    await screen.findByText('Panel');
    await settle();
    await user.hover(screen.getByText('Tip trigger'));
    expect(await screen.findByText('Tip text')).toBeTruthy();

    rerender(ui(false));
    await settle();

    await user.keyboard('{Escape}');
    await settle();
    expect(present('Panel')).toBe(false);
  });

  it('a tooltip closed by pointer leave does not hold Escape', async () => {
    const user = userEvent.setup();
    render(
      <TooltipProvider>
        {panels.dialog(
          <Tooltip>
            <TooltipTrigger>Tip trigger</TooltipTrigger>
            <TooltipContent>Tip text</TooltipContent>
          </Tooltip>,
        )}
      </TooltipProvider>,
    );
    await screen.findByText('Panel');
    await settle();
    await user.hover(screen.getByText('Tip trigger'));
    expect(await screen.findByText('Tip text')).toBeTruthy();
    await user.unhover(screen.getByText('Tip trigger'));
    await settle();
    expect(present('Tip text')).toBe(false);

    await user.keyboard('{Escape}');
    await settle();
    expect(present('Panel')).toBe(false);
  });

  it('under StrictMode one Escape still closes exactly one layer', async () => {
    const user = userEvent.setup();
    render(
      <StrictMode>
        <TooltipProvider>
          {panels.dialog(
            <Popover>
              <PopoverTrigger openOnHover delay={0}>
                Pop trigger
              </PopoverTrigger>
              <PopoverContent>Pop body</PopoverContent>
            </Popover>,
          )}
        </TooltipProvider>
      </StrictMode>,
    );
    await screen.findByText('Panel');
    await settle();
    await act(async () => {
      screen.getByText('Other').focus();
    });
    await user.hover(screen.getByText('Pop trigger'));
    expect(await screen.findByText('Pop body')).toBeTruthy();
    await settle();

    await user.keyboard('{Escape}');
    await settle();
    expect(present('Pop body')).toBe(false);
    expect(present('Panel')).toBe(true);

    await user.keyboard('{Escape}');
    await settle();
    expect(present('Panel')).toBe(false);
  });
});

describe('event contract', () => {
  async function openPageTooltip() {
    const user = userEvent.setup();
    render(
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger>Tip trigger</TooltipTrigger>
          <TooltipContent>Tip text</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );
    await user.hover(screen.getByText('Tip trigger'));
    expect(await screen.findByText('Tip text')).toBeTruthy();
    const seen = vi.fn();
    document.addEventListener('keydown', seen);

    return {
      user,
      seen,
      stop: () => document.removeEventListener('keydown', seen),
    };
  }

  it('hides Escape from page listeners while it closes a layer, then lets it through', async () => {
    const { user, seen, stop } = await openPageTooltip();

    await user.keyboard('{Escape}');
    await settle();
    expect(present('Tip text')).toBe(false);
    expect(seen).not.toHaveBeenCalled();

    await user.keyboard('{Escape}');
    stop();
    expect(seen).toHaveBeenCalledTimes(1);
  });

  it('ignores Escape pressed during IME composition', async () => {
    const { seen, stop } = await openPageTooltip();

    fireEvent.keyDown(document.body, { key: 'Escape', isComposing: true });
    stop();
    expect(seen).toHaveBeenCalledTimes(1);
  });

  it('ignores an Escape that something earlier already handled', async () => {
    const prevent = (event: Event) => event.preventDefault();
    window.addEventListener('keydown', prevent, true);
    const { seen, stop } = await openPageTooltip();

    fireEvent.keyDown(document.body, { key: 'Escape' });
    window.removeEventListener('keydown', prevent, true);
    stop();
    expect(seen).toHaveBeenCalledTimes(1);
  });
});

describe('slider tooltip', () => {
  it('returns on the next hover after Escape dismissed it', async () => {
    const user = userEvent.setup();
    render(
      <Dialog defaultOpen>
        <DialogContent>
          <DialogTitle>Panel</DialogTitle>
          <DialogDescription>desc</DialogDescription>
          <Slider defaultValue={50} />
        </DialogContent>
      </Dialog>,
    );
    const thumb = await vi.waitFor(() => {
      const el = document.querySelector('[data-slot="slider-thumb"]');
      expect(el).toBeTruthy();
      return el as Element;
    });
    await user.hover(thumb);
    expect(await screen.findByRole('tooltip')).toBeTruthy();

    await user.keyboard('{Escape}');
    await settle();
    expect(screen.queryByRole('tooltip')).toBeNull();

    await user.unhover(thumb);
    await user.hover(thumb);
    expect(await screen.findByRole('tooltip')).toBeTruthy();
  });
});

describe('layer rank follows the latest open', () => {
  it('a select reopened after a tooltip opened closes before that tooltip', async () => {
    const user = userEvent.setup();
    render(
      <TooltipProvider>
        {panels.dialog(
          <>
            <Select
              items={[
                { value: 'a', label: 'Option A' },
                { value: 'b', label: 'Option B' },
              ]}
              defaultValue="a">
              <SelectTrigger aria-label="Choice">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="a">
                  <SelectItemText>Option A</SelectItemText>
                </SelectItem>
                <SelectItem value="b">
                  <SelectItemText>Option B</SelectItemText>
                </SelectItem>
              </SelectContent>
            </Select>
            <Tooltip>
              <TooltipTrigger>Tip trigger</TooltipTrigger>
              <TooltipContent>Tip text</TooltipContent>
            </Tooltip>
          </>,
        )}
      </TooltipProvider>,
    );
    await screen.findByText('Panel');
    await settle();
    const choice = screen.getByLabelText('Choice');
    await act(async () => {
      choice.focus();
    });

    // Open and close the select. Base UI keeps its popup mounted afterwards.
    await user.keyboard('{Enter}');
    await settle();
    expect(choice.getAttribute('aria-expanded')).toBe('true');
    await user.keyboard('{Escape}');
    await settle();
    expect(choice.getAttribute('aria-expanded')).toBe('false');

    // A tooltip opens while the select is closed, then the select reopens.
    await user.hover(screen.getByText('Tip trigger'));
    expect(await screen.findByText('Tip text')).toBeTruthy();
    await act(async () => {
      choice.focus();
    });
    await user.keyboard('{Enter}');
    await settle();
    expect(choice.getAttribute('aria-expanded')).toBe('true');

    await user.keyboard('{Escape}');
    await settle();
    expect(choice.getAttribute('aria-expanded')).toBe('false');
    expect(present('Tip text')).toBe(true);
    expect(present('Panel')).toBe(true);
  });
});

describe('a popup reopened with a tooltip inside it', () => {
  it('closes the tooltip mounted by the reopen before the select itself', async () => {
    function Page() {
      const [showTip, setShowTip] = useState(false);

      return (
        <TooltipProvider>
          {panels.dialog(
            <Select
              items={[
                { value: 'a', label: 'Option A' },
                { value: 'b', label: 'Option B' },
              ]}
              defaultValue="a"
              onOpenChange={setShowTip}>
              <SelectTrigger aria-label="Choice">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="a">
                  <SelectItemText>Option A</SelectItemText>
                </SelectItem>
                {showTip && (
                  <Tooltip defaultOpen>
                    <TooltipTrigger>Tip trigger</TooltipTrigger>
                    <TooltipContent>Tip text</TooltipContent>
                  </Tooltip>
                )}
              </SelectContent>
            </Select>,
          )}
        </TooltipProvider>
      );
    }

    const user = userEvent.setup();
    render(<Page />);
    await screen.findByText('Panel');
    await settle();
    const choice = screen.getByLabelText('Choice');
    await act(async () => {
      choice.focus();
    });

    // First open mounts the tooltip. Closing unmounts it; the popup stays.
    await user.keyboard('{Enter}');
    await settle();
    for (
      let i = 0;
      i < 2 && choice.getAttribute('aria-expanded') === 'true';
      i++
    ) {
      await user.keyboard('{Escape}');
      await settle();
    }
    expect(choice.getAttribute('aria-expanded')).toBe('false');
    expect(present('Tip text')).toBe(false);

    // Reopening mounts a default-open tooltip in the same commit.
    await user.keyboard('{Enter}');
    await settle();
    expect(choice.getAttribute('aria-expanded')).toBe('true');
    expect(present('Tip text')).toBe(true);

    await user.keyboard('{Escape}');
    await settle();
    expect(present('Tip text')).toBe(false);
    expect(choice.getAttribute('aria-expanded')).toBe('true');

    await user.keyboard('{Escape}');
    await settle();
    expect(choice.getAttribute('aria-expanded')).toBe('false');
    expect(present('Panel')).toBe(true);
  });
});

describe('focused trigger', () => {
  it('lets an Escape handler on the trigger run before the tooltip closes', async () => {
    const user = userEvent.setup();
    const onCancelEdit = vi.fn();
    render(
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger
            render={
              <input
                aria-label="Name"
                onKeyDown={event => {
                  if (event.key === 'Escape') onCancelEdit();
                }}
              />
            }
          />
          <TooltipContent>Tip text</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );
    const input = screen.getByLabelText('Name');
    await user.hover(input);
    expect(await screen.findByText('Tip text')).toBeTruthy();
    await act(async () => {
      input.focus();
    });

    await user.keyboard('{Escape}');
    await settle();
    expect(onCancelEdit).toHaveBeenCalledTimes(1);
  });
});
