import { table } from 'table';

export function printTable(data: any[]) {
  if (data.length === 0) {
    console.log('No data to display');
    return;
  }

  const headers = Object.keys(data[0]);
  const rows = data.map((row) => headers.map((header) => String(row[header] || '-')));

  const output = table([headers, ...rows], {
    border: {
      topBody: '─',
      topJoin: '┬',
      topLeft: '┌',
      topRight: '┐',
      bottomBody: '─',
      bottomJoin: '┴',
      bottomLeft: '└',
      bottomRight: '┘',
      bodyLeft: '│',
      bodyRight: '│',
      bodyJoin: '│',
      joinBody: '─',
      joinLeft: '├',
      joinRight: '┤',
      joinJoin: '┼',
    },
  });

  console.log(output);
}

