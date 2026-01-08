declare module 'react-big-calendar' {
  import * as React from 'react';

  export type View = 'month' | 'week' | 'work_week' | 'day' | 'agenda';
  export const Views: Record<string, View>;

  export interface Event {
    title?: string;
    start: Date;
    end: Date;
    allDay?: boolean;
    resource?: any;
  }

  export interface SlotInfo {
    start: Date;
    end: Date;
    slots: Date[];
    action: 'select' | 'click' | 'doubleClick';
  }

  export interface CalendarProps<TEvent = Event> extends React.HTMLAttributes<HTMLDivElement> {
    localizer: any;
    events: TEvent[];
    startAccessor?: string | ((event: TEvent) => Date);
    endAccessor?: string | ((event: TEvent) => Date);
    defaultView?: View;
    views?: View[] | { [K in View]?: boolean };
    messages?: Record<string, string | ((...args: any[]) => string)>;
    eventPropGetter?: (event: TEvent, start: Date, end: Date, isSelected: boolean) => { style?: React.CSSProperties; className?: string };
    onSelectEvent?: (event: TEvent, e: React.SyntheticEvent) => void;
    onSelectSlot?: (slotInfo: SlotInfo) => void;
    selectable?: boolean;
    popup?: boolean;
    culture?: string;
    components?: Record<string, any>;
  }

  export function Calendar<TEvent = Event>(props: CalendarProps<TEvent>): React.ReactElement;
  export function dateFnsLocalizer(config: any): any;
}

