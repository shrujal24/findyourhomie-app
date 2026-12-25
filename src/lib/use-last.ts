import { useState } from "react";

/** The value, or the last one there was. Keeps a sheet's words in place while it slides away.
 * Give it something that stays the same between draws, such as state or an id: a new object each time never settles. */
export function useLast<T>(value: T | null): T | null {
  const [last, setLast] = useState(value);
  if (value !== null && value !== last) setLast(value);
  return value ?? last;
}
