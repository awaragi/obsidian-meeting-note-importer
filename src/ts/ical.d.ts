declare module "ical.js" {
  export function parse(input: string): unknown;

  export class Time {
    toJSDate(): Date;
    toString(): string;
    compare(other: Time): number;
    clone(): Time;
    addDuration(duration: unknown): void;
    convertToZone(zone: unknown): Time;
    zone: unknown;
  }

  export class Property {
    getFirstValue(): unknown;
    toJSON(): [string, Record<string, string>, ...unknown[]];
  }

  export class Component {
    constructor(jcal: unknown);
    parent: Component | null;
    getFirstSubcomponent(name: string): Component | null;
    getAllSubcomponents(name: string): Component[];
    getFirstProperty(name: string): Property | null;
    getFirstPropertyValue(name: string): unknown;
    getAllProperties(name: string): Property[];
    hasProperty(name: string): boolean;
  }

  export class Event {
    constructor(component: Component, options?: { strictExceptions?: boolean });
    component: Component;
    startDate: Time;
    endDate: Time;
    duration: unknown;
    isRecurring(): boolean;
    isRecurrenceException(): boolean;
    iterator(startTime?: Time): RecurExpansion;
    getOccurrenceDetails(occurrence: Time): {
      recurrenceId: Time;
      item: Event;
      startDate: Time;
      endDate: Time;
    };
  }

  export class RecurExpansion {
    constructor(options: { component: Component; dtstart: Time });
    complete: boolean;
    next(): Time | null;
  }
}
