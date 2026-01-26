'use client'

import * as React from 'react'
import { Check, ChevronsUpDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'

export interface ComboboxOption {
  value: string
  label: string
}

interface ComboboxProps {
  options: ComboboxOption[]
  value?: string
  onSelect: (value: string) => void
  placeholder?: string
  searchPlaceholder?: string
  emptyPlaceholder?: string
  disabled?: boolean
  className?: string
  autoFocus?: boolean
  onBlur?: () => void
}

export function Combobox({
  options,
  value,
  onSelect,
  placeholder = 'Selecione uma opção...',
  searchPlaceholder = 'Buscar opção...',
  emptyPlaceholder = 'Nenhuma opção encontrada.',
  disabled = false,
  className,
  autoFocus,
  onBlur,
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false)

  const selectedLabel = options.find((option) => option.value === value)?.label

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          role="combobox"
          aria-expanded={open}
          className={cn(
            // Base layout and structure
            'flex h-10 w-full items-center justify-between rounded-md border px-3 py-2 text-sm ring-offset-background disabled:cursor-not-allowed disabled:opacity-50',
            // --- Custom Style Combination ---
            // 1. Background: Dark theme color, with gray on hover
            'bg-background hover:bg-accent',
            // 2. Border: Gray by default, red on interaction
            'border-border transition-colors ease-in-out duration-200 hover:border-destructive focus:border-destructive',
            // 3. Focus Ring: A subtle red ring to match the border
            'focus:outline-none focus:ring-1 focus:ring-destructive/50 focus:ring-offset-0',
            // 4. Text Color: Muted for placeholder, default (light) for selected value. Text color does not change on hover.
            {
              'text-muted-foreground': !selectedLabel,
              'text-foreground': selectedLabel,
            },
            className
          )}
          disabled={disabled}
          autoFocus={autoFocus}
          onBlur={onBlur}
        >
          {selectedLabel || placeholder}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent 
        className={cn(
          'w-[--radix-popover-trigger-width] p-0',
          // Glassmorphism style for the dropdown panel
          'z-50 overflow-hidden rounded-md border border-primary/30 bg-background/95 shadow-lg backdrop-blur-sm',
          'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95'
        )}
      >
        {/* Command component MUST be transparent for the PopoverContent style to show */}
        <Command className="bg-transparent">
          <CommandInput placeholder={searchPlaceholder} />
          <CommandList>
            <CommandEmpty>{emptyPlaceholder}</CommandEmpty>
            <CommandGroup>
              {options.map((option) => (
                <CommandItem
                  key={option.value}
                  value={option.label}
                  onSelect={() => {
                    onSelect(option.value === value ? '' : option.value)
                    setOpen(false)
                  }}
                  className="cursor-pointer"
                >
                  <Check
                    className={cn(
                      'mr-2 h-4 w-4',
                      value === option.value ? 'opacity-100' : 'opacity-0',
                    )}
                  />
                  {option.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
