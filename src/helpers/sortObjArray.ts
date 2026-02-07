function sortObjArray<T>(arr: T[], key: keyof T): T[] {
  return [...arr].sort((a, b) => {
    const av = a[key];
    const bv = b[key];

    if (av == null) return 1;
    if (bv == null) return -1;

    if (av < bv) return -1;
    if (av > bv) return 1;
    return 0;
  });
}

export { sortObjArray };
