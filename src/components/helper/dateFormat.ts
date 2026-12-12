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