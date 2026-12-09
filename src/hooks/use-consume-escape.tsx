'use client';

import * as React from 'react';

/**
 * While `open`, the first Escape closes this overlay only and is hidden from
 * every other layer (e.g. the Dialog/Sheet around a Tooltip).
 *
 * Base UI routes Escape to the focused element's React `onKeyDown` first. A
 * hover-opened tooltip while focus sits elsewhere in a dialog therefore lets
 * the dialog close on the same keystroke (mui/base-ui#4022). A capture
 * listener on `window` runs before React and document listeners, so we close
 * the overlay ourselves and stop the event there. WCAG 1.4.13 (Dismissible).
 *
 * Remove once Base UI orders Escape across layers.
 */
function useConsumeEscape(open: boolean, close: () => void) {
  const closeRef = React.useRef(close);
  closeRef.current = close;

  React.useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      if (event.isComposing) return;
      closeRef.current();
      event.stopPropagation();
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [open]);
}

export { useConsumeEscape };
