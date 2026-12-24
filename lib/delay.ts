export const delay = <T>(data: T, ms = 250) =>
  new Promise<T>((resolve) => setTimeout(() => resolve(data), ms));
