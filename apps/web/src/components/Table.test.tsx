import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from './Table.js';

describe('Table', () => {
  it('renders a real table with header, rows and cells', () => {
    render(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Domain</TableHead>
            <TableHead>Mastery</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Problem solving</TableCell>
            <TableCell>55%</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );

    // Roles, not class names: this is the structure a screen reader navigates,
    // so a `<div>` "table" would pass a class assertion and fail this one.
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getAllByRole('columnheader').map((cell) => cell.textContent)).toEqual(['Domain', 'Mastery']);
    expect(screen.getByRole('cell', { name: 'Problem solving' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: '55%' })).toBeInTheDocument();
  });

  it('keeps the header associated with its body through the row structure', () => {
    render(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Domain</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Problem solving</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );

    const headerRow = screen.getAllByRole('row')[0];
    expect(within(headerRow).getAllByRole('columnheader')).toHaveLength(1);
    expect(screen.getAllByRole('row')).toHaveLength(2);
  });

  it('uses the caption as the table’s accessible name', () => {
    render(
      <Table>
        <TableCaption>Mastery by domain</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Domain</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Problem solving</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );

    // Without the caption the table is announced as just "table", with no clue
    // what its three columns mean. This proves the caption is wired to the table
    // rather than rendered as loose text above it.
    expect(screen.getByRole('table', { name: 'Mastery by domain' })).toBeInTheDocument();
  });

  it('renders a footer row without promoting it to a header', () => {
    render(
      <Table>
        <TableBody>
          <TableRow>
            <TableCell>Problem solving</TableCell>
          </TableRow>
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell>1 domain</TableCell>
          </TableRow>
        </TableFooter>
      </Table>,
    );

    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.queryAllByRole('columnheader')).toHaveLength(0);
  });

  it('renders an empty body as no rows rather than a broken table', () => {
    render(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Domain</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody />
      </Table>,
    );

    // The header still exists, so an empty feed keeps its column labels; only the
    // data rows are absent. RecentEvidenceList relies on this for the zero state.
    expect(screen.getAllByRole('columnheader')).toHaveLength(1);
    expect(screen.getAllByRole('row')).toHaveLength(1);
    expect(screen.queryAllByRole('rowheader')).toHaveLength(0);
  });

  it('merges caller classes with the component defaults', () => {
    render(
      <Table className="mt-6">
        <TableBody>
          <TableRow className="opacity-70">
            <TableCell className="text-right">1 domain</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );

    // Additive, not replacing: dropping `w-full` or `border-b` would leave the
    // table unstyled in a way no single assertion would catch.
    expect(screen.getByRole('table')).toHaveClass('w-full');
    expect(screen.getByRole('table')).toHaveClass('mt-6');
    expect(screen.getByRole('row')).toHaveClass('border-b');
    expect(screen.getByRole('cell')).toHaveClass('text-right');
  });
});
