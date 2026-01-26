import { format } from "date-fns"
import { ptBR } from 'date-fns/locale';
import { Calendar as CalendarIcon } from "lucide-react"
import { SelectSingleEventHandler } from "react-day-picker";

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

export interface DatePickerProps {
    selected: Date | undefined;
    onSelect: SelectSingleEventHandler;
    disabled?: boolean;
    fromDate?: Date;
  }
  
export function DatePicker({
    selected,
    onSelect,
    disabled = false,
    fromDate,
}: DatePickerProps) {

    return (
        <Popover>
        <PopoverTrigger asChild>
            <Button
              className={cn(
                // Base layout and structure
                "flex h-10 w-full items-center rounded-md border px-3 py-2 text-sm font-normal ring-offset-background disabled:cursor-not-allowed disabled:opacity-50",
                // DatePicker specific layout
                "justify-start text-left",
                // --- Custom Style Combination ---
                // 1. Background: Dark theme color, with gray on hover
                "bg-background hover:bg-accent",
                // 2. Border: Gray by default, red on interaction
                "border-border transition-colors ease-in-out duration-200 hover:border-destructive focus:border-destructive",
                // 3. Focus Ring: A subtle red ring to match the border
                "focus:outline-none focus:ring-1 focus:ring-destructive/50 focus:ring-offset-0",
                // 4. Text Color: Muted for placeholder, default (light) for selected value
                {
                  "text-muted-foreground": !selected,
                  "text-foreground": selected,
                }
              )}
              disabled={disabled}
            >
              <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />
              {selected ? format(selected, "dd/MM/yyyy", { locale: ptBR }) : <span>Selecione uma data</span>}
            </Button>
        </PopoverTrigger>
        <PopoverContent 
            className={cn(
                "w-auto p-0",
                'z-50 overflow-hidden rounded-md border border-primary/30 bg-background/95 shadow-lg backdrop-blur-sm',
                'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95'
            )}
        >
            <Calendar
            mode="single"
            selected={selected}
            onSelect={onSelect}
            initialFocus
            locale={ptBR}
            fromDate={fromDate}
            />
        </PopoverContent>
        </Popover>
    )
    }
