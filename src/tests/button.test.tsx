import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Button } from '@/components/ui/button';

afterEach(() => {
  cleanup();
});

describe('Button', () => {
  it('triggers onClick when clicked', () => {
    const onClick = vi.fn();

    render(<Button onClick={onClick}>Click me</Button>);

    fireEvent.click(screen.getByRole('button', { name: 'Click me' }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('does not trigger onClick when disabled', () => {
    const onClick = vi.fn();

    render(
      <Button disabled onClick={onClick}>
        Disabled button
      </Button>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Disabled button' }));

    expect(onClick).not.toHaveBeenCalled();
  });

  it('scopes the ghost underline to the generated label, not consumer spans', () => {
    render(
      <Button variant="ghost">
        Label
        <span data-testid="custom">3</span>
      </Button>,
    );

    const button = screen.getByRole('button');
    expect(button.className).toContain(
      '[&>[data-slot=button-label]]:underline',
    );
    expect(button.className).not.toContain('[&>span');
    expect(screen.getByText('Label')).toHaveAttribute(
      'data-slot',
      'button-label',
    );
    expect(screen.getByTestId('custom')).not.toHaveAttribute('data-slot');
  });
});
