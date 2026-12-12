export const formatOrderCode = (id: string) => {
  const clean = id.replace(/-/g, '').slice(0, 8).toUpperCase();
  return `#${clean}`;
};