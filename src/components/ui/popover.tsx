'use client';

import { Popover as PopoverPrimitive } from '@base-ui/react/popover';
import * as React from 'react';

import {
  CloseOnHideProvider,
  useOverlayRootState,
  usePopupActivityRef,
} from '@/hooks/use-close-on-activity-hide';
import { useConsumeEscape } from '@/hooks/use-consume-escape';
import { cn } from '@/lib/utils';

function Popover({ ...props }: PopoverPrimitive.Root.Props) {
  const state = useOverlayRootState(props);
  useConsumeEscape(state.open, state.close);
  return (
    <CloseOnHideProvider value={state.close}>
      <PopoverPrimitive.Root
        data-slot="popover"
        {...props}
        open={state.open}
        onOpenChange={state.onOpenChange}
      />
    </CloseOnHideProvider>
  );
}

function PopoverTrigger({ ...props }: PopoverPrimitive.Trigger.Props) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}

function PopoverContent({
  className,
  align = 'center',
  alignOffset = 0,
  side = 'bottom',
  sideOffset = 4,
  anchor,
  ref,
  ...props
}: PopoverPrimitive.Popup.Props &
  Pick<
    PopoverPrimitive.Positioner.Props,
    'align' | 'alignOffset' | 'anchor' | 'side' | 'sideOffset'
  >) {
  const popupRef = usePopupActivityRef<HTMLDivElement>(ref);
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        side={side}
        sideOffset={sideOffset}
        className="isolate z-50">
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          ref={popupRef}
          className={cn(
            'bg-fill-onsurface-ui-1 text-fg-primary shadow-elevation-2',
            'z-50 flex w-[280px] max-w-[calc(100vw-2rem)] origin-(--transform-origin) flex-col gap-0 pb-5 outline-hidden duration-100',
            'data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95',
            'data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2',
            className,
          )}
          {...props}
        />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  );
}

function PopoverMedia({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="popover-media"
      className={cn(
        'bg-fill-onsurface-ui-2 relative w-full shrink-0 overflow-clip',
        '[&>img]:absolute [&>img]:inset-0 [&>img]:size-full [&>img]:object-cover',
        className,
      )}
      {...props}
    />
  );
}

function PopoverHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="popover-header"
      className={cn('flex w-full flex-col gap-2 px-4 pt-5', className)}
      {...props}
    />
  );
}

function PopoverTitle({ className, ...props }: PopoverPrimitive.Title.Props) {
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      className={cn(
        'paragraph-regular-emphasised-600 text-fg-primary',
        className,
      )}
      {...props}
    />
  );
}

function PopoverDescription({
  className,
  ...props
}: PopoverPrimitive.Description.Props) {
  return (
    <PopoverPrimitive.Description
      data-slot="popover-description"
      className={cn('paragraph-regular-primary text-fg-secondary', className)}
      {...props}
    />
  );
}

function PopoverBody({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="popover-body"
      className={cn('flex w-full flex-col gap-4 px-4 pt-5', className)}
      {...props}
    />
  );
}

function PopoverFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="popover-footer"
      className={cn('flex w-full items-center gap-2 px-4 pt-5', className)}
      {...props}
    />
  );
}

export {
  Popover,
  PopoverBody,
  PopoverContent,
  PopoverDescription,
  PopoverFooter,
  PopoverHeader,
  PopoverMedia,
  PopoverTitle,
  PopoverTrigger,
};
