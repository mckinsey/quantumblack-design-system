import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { DialogTrigger } from '@/components/ui/dialog';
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

function tooltip() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger>Trigger</TooltipTrigger>
        <TooltipContent>Tip text</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

const containers = {
  dialog: () => (
    <Dialog defaultOpen>
      <DialogContent>
        <DialogTitle>Panel</DialogTitle>
        <DialogDescription>desc</DialogDescription>
        <button type="button">Other</button>
        {tooltip()}
      </DialogContent>
    </Dialog>
  ),
  sheet: () => (
    <Sheet defaultOpen>
      <SheetContent>
        <SheetTitle>Panel</SheetTitle>
        <SheetDescription>desc</SheetDescription>
        <button type="button">Other</button>
        {tooltip()}
      </SheetContent>
    </Sheet>
  ),
};

describe.each(Object.entries(containers))(
  'tooltip Escape inside %s',
  (_, ui) => {
    it('first Esc closes only a hover-opened tooltip, second closes the panel', async () => {
      const user = userEvent.setup();
      render(ui());
      // Focus stays on another control in the panel; tooltip opens by hover.
      await screen.findByText('Panel');
      await act(async () => {
        screen.getByText('Other').focus();
      });
      await user.hover(screen.getByText('Trigger'));
      expect(await screen.findByText('Tip text')).toBeTruthy();

      await user.keyboard('{Escape}');
      await settle();
      expect(screen.queryByText('Tip text')).toBeNull();
      expect(screen.queryByText('Panel')).toBeTruthy();

      await user.keyboard('{Escape}');
      await settle();
      expect(screen.queryByText('Panel')).toBeNull();
    });

    it('first Esc closes only a focus-opened tooltip', async () => {
      const user = userEvent.setup();
      render(ui());
      await screen.findByText('Panel');
      await settle(); // let the panel finish its own initial focus
      for (let i = 0; i < 5; i++) {
        if (document.activeElement?.textContent === 'Trigger') break;
        await user.tab();
      }
      expect(document.activeElement?.textContent).toBe('Trigger');
      await waitFor(() => expect(screen.queryByText('Tip text')).toBeTruthy(), {
        timeout: 4000,
      });

      await user.keyboard('{Escape}');
      await settle();
      expect(screen.queryByText('Tip text')).toBeNull();
      expect(screen.queryByText('Panel')).toBeTruthy();
    });
  },
);

function popover(hover: boolean) {
  return (
    <Popover>
      <PopoverTrigger openOnHover={hover} delay={0}>
        Pop trigger
      </PopoverTrigger>
      <PopoverContent>Pop body</PopoverContent>
    </Popover>
  );
}

const popoverContainers = {
  dialog: (hover: boolean) => (
    <Dialog defaultOpen>
      <DialogContent>
        <DialogTitle>Panel</DialogTitle>
        <DialogDescription>desc</DialogDescription>
        <button type="button">Other</button>
        {popover(hover)}
      </DialogContent>
    </Dialog>
  ),
  sheet: (hover: boolean) => (
    <Sheet defaultOpen>
      <SheetContent>
        <SheetTitle>Panel</SheetTitle>
        <SheetDescription>desc</SheetDescription>
        <button type="button">Other</button>
        {popover(hover)}
      </SheetContent>
    </Sheet>
  ),
};

describe.each(Object.entries(popoverContainers))(
  'popover Escape inside %s',
  (_, ui) => {
    const open = async (how: 'hover' | 'click') => {
      const user = userEvent.setup();
      render(ui(how === 'hover'));
      await screen.findByText('Panel');
      await settle(); // let the panel finish its own initial focus
      await act(async () => {
        screen.getByText('Other').focus();
      });
      const trigger = screen.getByText('Pop trigger');
      if (how === 'hover') await user.hover(trigger);
      else await user.click(trigger);
      expect(await screen.findByText('Pop body')).toBeTruthy();
      await settle(); // let the popover finish moving focus before we move it
      return user;
    };

    const expectPopoverThenPanel = async (
      user: ReturnType<typeof userEvent.setup>,
    ) => {
      await user.keyboard('{Escape}');
      await settle();
      expect(screen.queryByText('Pop body')).toBeNull();
      expect(screen.queryByText('Panel')).toBeTruthy();

      await user.keyboard('{Escape}');
      await settle();
      expect(screen.queryByText('Panel')).toBeNull();
    };

    it('hover-opened, focus elsewhere: first Esc closes only the popover', async () => {
      await expectPopoverThenPanel(await open('hover'));
    });

    it('click-opened, focus moved to another control: first Esc closes only the popover', async () => {
      const user = await open('click');
      await act(async () => {
        screen.getByText('Other').focus();
      });
      await expectPopoverThenPanel(user);
    });

    it('click-opened, focus left in the popover: first Esc closes only the popover', async () => {
      await expectPopoverThenPanel(await open('click'));
    });
  },
);

describe('Escape layering', () => {
  it('a nested tooltip closes before the popover that holds it', async () => {
    const user = userEvent.setup();
    render(
      <TooltipProvider>
        <Popover defaultOpen>
          <PopoverTrigger>Pop trigger</PopoverTrigger>
          <PopoverContent>
            <span>Pop body</span>
            <Tooltip defaultOpen>
              <TooltipTrigger>Inner trigger</TooltipTrigger>
              <TooltipContent>Inner tip</TooltipContent>
            </Tooltip>
          </PopoverContent>
        </Popover>
      </TooltipProvider>,
    );
    expect(await screen.findByText('Inner tip')).toBeTruthy();

    await user.keyboard('{Escape}');
    await settle();
    expect(screen.queryByText('Inner tip')).toBeNull();
    expect(screen.queryByText('Pop body')).toBeTruthy();

    await user.keyboard('{Escape}');
    await settle();
    expect(screen.queryByText('Pop body')).toBeNull();
  });

  it('an open select inside a popover handles Escape before the popover', async () => {
    const user = userEvent.setup();
    render(
      <Popover defaultOpen>
        <PopoverTrigger>Pop trigger</PopoverTrigger>
        <PopoverContent>
          <span>Pop body</span>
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
        </PopoverContent>
      </Popover>,
    );
    const choice = await screen.findByLabelText('Choice');
    await user.click(choice);
    await waitFor(() =>
      expect(choice.getAttribute('aria-expanded')).toBe('true'),
    );

    await user.keyboard('{Escape}');
    await settle();
    expect(choice.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByText('Pop body')).toBeTruthy();

    await user.keyboard('{Escape}');
    await settle();
    expect(screen.queryByText('Pop body')).toBeNull();
  });

  it('respects details.cancel() from onOpenChange', async () => {
    const user = userEvent.setup();
    render(
      <TooltipProvider>
        <Tooltip defaultOpen onOpenChange={(_, details) => details.cancel()}>
          <TooltipTrigger>Trigger</TooltipTrigger>
          <TooltipContent>Tip text</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );
    expect(await screen.findByText('Tip text')).toBeTruthy();

    await user.keyboard('{Escape}');
    await settle();
    expect(screen.queryByText('Tip text')).toBeTruthy();
  });

  it('respects details.cancel() when Base UI closes the popover itself', async () => {
    const user = userEvent.setup();
    render(
      <Popover defaultOpen onOpenChange={(_, details) => details.cancel()}>
        <PopoverTrigger>Pop trigger</PopoverTrigger>
        <PopoverContent>Pop body</PopoverContent>
      </Popover>,
    );
    expect(await screen.findByText('Pop body')).toBeTruthy();

    await user.click(document.body);
    await settle();
    expect(screen.queryByText('Pop body')).toBeTruthy();
  });

  it('a hovered slider tooltip closes on the first Escape, the dialog on the second', async () => {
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
    const thumb = await waitFor(() => {
      const el = document.querySelector('[data-slot="slider-thumb"]');
      expect(el).toBeTruthy();
      return el as Element;
    });
    await user.hover(thumb);
    expect(await screen.findByRole('tooltip')).toBeTruthy();

    await user.keyboard('{Escape}');
    await settle();
    expect(screen.queryByRole('tooltip')).toBeNull();
    expect(screen.queryByText('Panel')).toBeTruthy();

    await user.keyboard('{Escape}');
    await settle();
    expect(screen.queryByText('Panel')).toBeNull();
  });

  it('a dialog opened above a popover closes first, leaving the popover open', async () => {
    const user = userEvent.setup();
    render(
      <Popover defaultOpen>
        <PopoverTrigger>Pop trigger</PopoverTrigger>
        <PopoverContent>
          <span>Pop body</span>
          <Dialog>
            <DialogTrigger>Open dialog</DialogTrigger>
            <DialogContent>
              <DialogTitle>Modal</DialogTitle>
              <DialogDescription>desc</DialogDescription>
              <button type="button">Modal button</button>
            </DialogContent>
          </Dialog>
        </PopoverContent>
      </Popover>,
    );
    await user.click(await screen.findByText('Open dialog'));
    expect(await screen.findByText('Modal')).toBeTruthy();
    await act(async () => {
      screen.getByText('Modal button').focus();
    });

    await user.keyboard('{Escape}');
    await settle();
    expect(screen.queryByText('Modal')).toBeNull();
    expect(screen.queryByText('Pop body')).toBeTruthy();
  });

  it('a tooltip inside an open menu closes before the menu', async () => {
    const user = userEvent.setup();
    render(
      <TooltipProvider>
        <DropdownMenu defaultOpen>
          <DropdownMenuTrigger>Menu trigger</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Menu item</DropdownMenuItem>
            <Tooltip defaultOpen>
              <TooltipTrigger>Inner trigger</TooltipTrigger>
              <TooltipContent>Inner tip</TooltipContent>
            </Tooltip>
          </DropdownMenuContent>
        </DropdownMenu>
      </TooltipProvider>,
    );
    expect(await screen.findByText('Inner tip')).toBeTruthy();

    await user.keyboard('{Escape}');
    await settle();
    expect(screen.queryByText('Inner tip')).toBeNull();
    expect(screen.queryByText('Menu item')).toBeTruthy();

    await user.keyboard('{Escape}');
    await settle();
    expect(screen.queryByText('Menu item')).toBeNull();
  });

  it('lets focused popover content handle Escape itself', async () => {
    const user = userEvent.setup();
    const onCancelEdit = vi.fn();
    render(
      <Popover defaultOpen>
        <PopoverTrigger>Pop trigger</PopoverTrigger>
        <PopoverContent>
          <input
            aria-label="Name"
            onKeyDown={event => {
              if (event.key === 'Escape') {
                event.stopPropagation();
                onCancelEdit();
              }
            }}
          />
        </PopoverContent>
      </Popover>,
    );
    const input = await screen.findByLabelText('Name');
    await act(async () => {
      input.focus();
    });

    await user.keyboard('{Escape}');
    await settle();
    expect(onCancelEdit).toHaveBeenCalledTimes(1);
    expect(screen.queryByLabelText('Name')).toBeTruthy();
  });

  it('honours details.allowPropagation() so the dialog closes too', async () => {
    const user = userEvent.setup();
    render(
      <Dialog defaultOpen>
        <DialogContent>
          <DialogTitle>Panel</DialogTitle>
          <DialogDescription>desc</DialogDescription>
          <button type="button">Other</button>
          <TooltipProvider>
            <Tooltip
              defaultOpen
              onOpenChange={(_, details) => details.allowPropagation()}>
              <TooltipTrigger>Trigger</TooltipTrigger>
              <TooltipContent>Tip text</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </DialogContent>
      </Dialog>,
    );
    expect(await screen.findByText('Tip text')).toBeTruthy();
    await act(async () => {
      screen.getByText('Other').focus();
    });

    await user.keyboard('{Escape}');
    await settle();
    expect(screen.queryByText('Panel')).toBeNull();
  });

  it('dialog, popover and tooltip dismiss one layer per Escape', async () => {
    const user = userEvent.setup();
    render(
      <TooltipProvider>
        <Dialog defaultOpen>
          <DialogContent>
            <DialogTitle>Panel</DialogTitle>
            <DialogDescription>desc</DialogDescription>
            <button type="button">Other</button>
            <Popover defaultOpen>
              <PopoverTrigger>Pop trigger</PopoverTrigger>
              <PopoverContent>
                <span>Pop body</span>
                <Tooltip defaultOpen>
                  <TooltipTrigger>Inner trigger</TooltipTrigger>
                  <TooltipContent>Inner tip</TooltipContent>
                </Tooltip>
              </PopoverContent>
            </Popover>
          </DialogContent>
        </Dialog>
      </TooltipProvider>,
    );
    expect(await screen.findByText('Inner tip')).toBeTruthy();
    await act(async () => {
      screen.getByText('Other').focus();
    });

    await user.keyboard('{Escape}');
    await settle();
    expect(screen.queryByText('Inner tip')).toBeNull();
    expect(screen.queryByText('Pop body')).toBeTruthy();
    expect(screen.queryByText('Panel')).toBeTruthy();

    await user.keyboard('{Escape}');
    await settle();
    expect(screen.queryByText('Pop body')).toBeNull();
    expect(screen.queryByText('Panel')).toBeTruthy();

    await user.keyboard('{Escape}');
    await settle();
    expect(screen.queryByText('Panel')).toBeNull();
  });

  it('an anchor-only popover in a dialog closes before the dialog', async () => {
    function AnchorOnly() {
      const anchorRef = useRef<HTMLInputElement>(null);
      const [open, setOpen] = useState(true);

      return (
        <>
          <input ref={anchorRef} aria-label="Date" />
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverContent anchor={anchorRef}>Calendar body</PopoverContent>
          </Popover>
        </>
      );
    }

    const user = userEvent.setup();
    render(
      <Dialog defaultOpen>
        <DialogContent>
          <DialogTitle>Panel</DialogTitle>
          <DialogDescription>desc</DialogDescription>
          <AnchorOnly />
        </DialogContent>
      </Dialog>,
    );
    const input = await screen.findByLabelText('Date');
    expect(await screen.findByText('Calendar body')).toBeTruthy();
    await act(async () => {
      input.focus();
    });

    await user.keyboard('{Escape}');
    await settle();
    expect(screen.queryByText('Calendar body')).toBeNull();
    expect(screen.queryByText('Panel')).toBeTruthy();

    await user.keyboard('{Escape}');
    await settle();
    expect(screen.queryByText('Panel')).toBeNull();
  });

  it('does not swallow Escape for a controlled tooltip nobody can close', async () => {
    const user = userEvent.setup();
    const seenAtDocument = vi.fn();
    document.addEventListener('keydown', seenAtDocument);
    render(
      <TooltipProvider>
        <Tooltip open>
          <TooltipTrigger>Trigger</TooltipTrigger>
          <TooltipContent>Tip text</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );
    expect(await screen.findByText('Tip text')).toBeTruthy();

    await user.keyboard('{Escape}');
    document.removeEventListener('keydown', seenAtDocument);
    expect(seenAtDocument).toHaveBeenCalled();
  });
});
