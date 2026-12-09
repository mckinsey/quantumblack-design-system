'use client';

import * as React from 'react';

type OpenChangeHandler<TDetails> = (open: boolean, details: TDetails) => void;

/**
 * Owns the open state (controlled or uncontrolled) of a hover/focus overlay
 * root and makes its first Escape close it without closing the Dialog or Sheet
 * around it. Spread the result onto the Base UI root as `open` and
 * `onOpenChange`.
 *
 * Base UI routes Escape to the focused element's React `onKeyDown` first. A
 * tooltip or popover that does not hold focus therefore lets the surrounding
 * dialog close on the same keystroke (mui/base-ui#4022). A capture listener on
 * `window` runs before React and document listeners, so we close the overlay
 * ourselves and stop the event there. WCAG 1.4.13 (Dismissible).
 *
 * Remove once Base UI orders Escape across layers.
 */
function useConsumeEscape<TDetails>(props: {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: OpenChangeHandler<TDetails>;
}): { open: boolean; onOpenChange: OpenChangeHandler<TDetails> } {
  const { open: openProp, defaultOpen = false, onOpenChange } = props;
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen);
  const open = openProp ?? uncontrolled;

  const onOpenChangeRef = React.useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;

  const handleOpenChange = React.useCallback<OpenChangeHandler<TDetails>>(
    (next, details) => {
      setUncontrolled(next);
      onOpenChangeRef.current?.(next, details);
    },
    [],
  );

  React.useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      if (event.isComposing) return;
      handleOpenChange(false, {
        reason: 'escape-key',
        event,
        cancel() {},
        allowPropagation() {},
      } as unknown as TDetails);
      event.stopPropagation();
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [open, handleOpenChange]);

  return { open, onOpenChange: handleOpenChange };
}

export { useConsumeEscape };
