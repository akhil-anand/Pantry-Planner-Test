"use client"

import { DayPicker, getDefaultClassNames } from "react-day-picker"
import { cn } from "@/lib/utils"

export function Calendar({className,classNames,showOutsideDays=true,...props}) {
  const base = getDefaultClassNames()
  return <DayPicker showOutsideDays={showOutsideDays} className={cn("w-fit text-sm",className)}
    classNames={{
      months:"relative flex", month:"space-y-2",
      month_caption:"flex h-9 items-center justify-center font-bold",
      nav:"absolute inset-x-0 top-0 flex justify-between",
      button_previous:"grid size-9 place-items-center rounded-lg hover:bg-muted",
      button_next:"grid size-9 place-items-center rounded-lg hover:bg-muted",
      chevron:"size-4 fill-current",
      weekday:"text-xs font-semibold text-neutral-500",
      day:"p-0 text-center",
      day_button:cn(base.day_button,"size-[min(11vw,2.4rem)] rounded-lg hover:bg-muted"),
      selected:"[&_button]:bg-primary [&_button]:text-white",
      today:"font-black underline",outside:"opacity-40",disabled:"opacity-30",
      ...classNames
    }} {...props}/>
}
