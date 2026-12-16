'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { type DemoExample, createLegacyDemo } from '@/lib/demo-utils';

const SIDES = ['top', 'right', 'bottom', 'left'] as const;

function ProfileFields() {
  return (
    <div className="grid flex-1 auto-rows-min gap-6 px-4">
      <div className="grid gap-3">
        <Label htmlFor="sheet-demo-name">Name</Label>
        <Input id="sheet-demo-name" defaultValue="Pedro Duarte" />
      </div>
      <div className="grid gap-3">
        <Label htmlFor="sheet-demo-username">Username</Label>
        <Input id="sheet-demo-username" defaultValue="@peduarte" />
      </div>
    </div>
  );
}

export function SheetDemo() {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" />}>Open</SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Edit profile</SheetTitle>
          <SheetDescription>
            Make changes to your profile here. Click save when you&apos;re done.
          </SheetDescription>
        </SheetHeader>
        <ProfileFields />
        <SheetFooter>
          <SheetClose render={<Button type="submit" />}>
            Save changes
          </SheetClose>
          <SheetClose render={<Button variant="outline" />}>Close</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

export function SheetSide() {
  return (
    <div className="flex flex-wrap gap-2">
      {SIDES.map(side => (
        <Sheet key={side}>
          <SheetTrigger render={<Button variant="outline" />}>
            {side.charAt(0).toUpperCase() + side.slice(1)}
          </SheetTrigger>
          <SheetContent side={side} className="max-h-dvh">
            <SheetHeader>
              <SheetTitle>Edit profile</SheetTitle>
              <SheetDescription>
                Make changes to your profile here. Click save when you&apos;re
                done.
              </SheetDescription>
            </SheetHeader>
            <div className="min-h-0 flex-1 overflow-y-auto px-4 text-sm">
              {Array.from({ length: side === 'top' ? 2 : 6 }, (_, i) => (
                <p key={i} className="mb-4 leading-normal">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed
                  do eiusmod tempor incididunt ut labore et dolore magna aliqua.
                </p>
              ))}
            </div>
            <SheetFooter>
              <SheetClose render={<Button type="submit" />}>
                Save changes
              </SheetClose>
              <SheetClose render={<Button variant="outline" />}>
                Close
              </SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      ))}
    </div>
  );
}

export function SheetNoCloseButton() {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" />}>
        No close button
      </SheetTrigger>
      <SheetContent showCloseButton={false}>
        <SheetHeader>
          <SheetTitle>No close button</SheetTitle>
          <SheetDescription>
            This sheet has no close button in the corner. Use the action below
            or press Escape to dismiss it.
          </SheetDescription>
        </SheetHeader>
        <SheetFooter>
          <SheetClose render={<Button variant="outline" />}>Dismiss</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

export const examples: DemoExample[] = [
  {
    name: 'SheetDemo',
    title: 'Default',
    description:
      'Right-hand sheet with a header, form fields, and footer actions.',
  },
  {
    name: 'SheetSide',
    title: 'Side',
    description: 'Use the side prop to open from top, right, bottom, or left.',
  },
  {
    name: 'SheetNoCloseButton',
    title: 'No close button',
    description: 'Hide the corner close button with showCloseButton={false}.',
  },
];

export const sheet = createLegacyDemo('sheet', examples, {
  SheetDemo: <SheetDemo />,
  SheetSide: <SheetSide />,
  SheetNoCloseButton: <SheetNoCloseButton />,
});
