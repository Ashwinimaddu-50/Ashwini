export function exportToCsv(filename: string, headers: string[], rows: (string | number | boolean | undefined | null)[][]): void {
  const escapeCell = (val: string | number | boolean | undefined | null): string => {
    const str = val === undefined || val === null ? '' : String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvLines = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ];

  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function maskApaarId(rawInput: string): { raw: string; masked: string } {
  const digits = rawInput.replace(/[^0-9]/g, '').slice(0, 12);
  if (digits.length === 12) {
    const formatted = `${digits.slice(0, 4)}-${digits.slice(4, 8)}-${digits.slice(8, 12)}`;
    const masked = `XXXX-XXXX-${digits.slice(8, 12)}`;
    return { raw: formatted, masked };
  }
  const clean = rawInput.trim().toUpperCase();
  const lastFour = clean.slice(-4).padStart(4, '0');
  return {
    raw: clean || `XXXX-XXXX-${lastFour}`,
    masked: `XXXX-XXXX-${lastFour}`,
  };
}
