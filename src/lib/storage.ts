export const saveOnDevice = <T>(key: string, value: T) => {
  const exists = getFromDevice(key) as T;
  if (exists) return exists;
  localStorage.setItem(key, JSON.stringify(value));
  return value;
};

export const getFromDevice = <T>(key: string) => {
  const json = localStorage.getItem(key);
  if (!json) return;
  return JSON.parse(json) as unknown as T;
};

export const deleteFromDevice = (key: string) => {
  void localStorage.removeItem(key);
};
