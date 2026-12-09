import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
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
      await waitFor(() => expect(screen.queryByText('Tip text')).toBeTruthy());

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
