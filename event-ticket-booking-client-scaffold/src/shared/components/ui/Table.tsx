import type { HTMLAttributes, TableHTMLAttributes } from 'react';

interface TableProps extends TableHTMLAttributes<HTMLTableElement> {}

export function Table({ className = '', ...props }: TableProps) {
  return (
    <div className="border-border w-full overflow-x-auto rounded-xl border">
      <table
        {...props}
        className={['w-full border-collapse text-left text-sm', className].join(' ')}
      />
    </div>
  );
}

export function TableHeader({ className = '', ...props }: HTMLAttributes<HTMLTableSectionElement>) {
  return <thead {...props} className={['bg-surface-muted text-muted', className].join(' ')} />;
}

export function TableBody({ className = '', ...props }: HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody {...props} className={className} />;
}

export function TableRow({ className = '', ...props }: HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr {...props} className={['border-border border-b last:border-b-0', className].join(' ')} />
  );
}

export function TableHead({ className = '', ...props }: HTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      {...props}
      scope="col"
      className={[
        'px-4 py-3 text-xs font-semibold tracking-wide whitespace-nowrap uppercase',
        className,
      ].join(' ')}
    />
  );
}

export function TableCell({ className = '', ...props }: HTMLAttributes<HTMLTableCellElement>) {
  return <td {...props} className={['px-4 py-3 align-middle', className].join(' ')} />;
}
