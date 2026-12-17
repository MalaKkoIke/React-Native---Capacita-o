export function formatarMoeda(valor: number): string {
  return valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export function formatarData(data: string, mostrarAno = false): string {
  const [ano, mes, dia] = data.split('-').map(Number);
  const dataLocal = new Date(0);
  dataLocal.setFullYear(ano, mes - 1, dia);
  dataLocal.setHours(12, 0, 0, 0);
  return dataLocal.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    ...(mostrarAno ? { year: 'numeric' as const } : {}),
  });
}