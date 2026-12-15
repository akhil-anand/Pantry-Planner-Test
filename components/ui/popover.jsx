"use client"

import { Popover as Primitive } from "radix-ui"
import { cn } from "@/lib/utils"

export const Popover = Primitive.Root
export const PopoverTrigger = Primitive.Trigger
export function PopoverContent({ className, align="center", sideOffset=4, ...props }) {
  return <Primitive.Portal>
    <Primitive.Content data-slot="popover-content" align={align} sideOffset={sideOffset} className={cn(
      "z-[65] max-h-[var(--radix-popover-content-available-height)] overflow-auto rounded-2xl border border-border bg-white p-3 shadow-lg",className
    )} {...props}/>
  </Primitive.Portal>
}
