export const addDaysLabel = (iso: string, daysToAdd: number) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'TBD';
  date.setDate(date.getDate() + daysToAdd);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
};

export const formatShortDateTime = (iso: string) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const dayMonth = date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
  });
  const time = date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  return `${dayMonth}, ${time}`;
};

export const formatDateLabel = (iso: string) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
};

export const formatReadableDate = (isoString: string) => {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) return isoString;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};
export const formatMonthShort = (year: number, month: number) =>
  new Date(year, month - 1, 1).toLocaleString("en-US", { month: "short" });