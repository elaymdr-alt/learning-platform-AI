import * as React from "react";

type TableProps = React.ComponentProps<"table"> & {
  className?: string;
};

function Table({ className, ...props }: TableProps) {
  return (
    <table
      className={["w-full caption-bottom text-sm", className].filter(Boolean).join(" ")}
      {...props}
    />
  );
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead className={[ "[&_tr]:border-b", className].filter(Boolean).join(" ")} {...props} />;
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      className={["[&_tr:last-child]:border-0", className].filter(Boolean).join(" ")}
      {...props}
    />
  );
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      role="contentinfo"
      className={["border-t bg-muted/50 font-medium [&>tr]:last:border-b-0", className].filter(Boolean).join(" ")}
      {...props}
    />
  );
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      className={["border-b transition-colors hover:bg-muted/50 has-aria-expanded:bg-muted/50 data-[state=selected]:bg-muted", className].filter(Boolean).join(" ")}
      {...props}
    />
  );
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      className={["h-10 px-2 text-start align-middle font-medium whitespace-nowrap text-foreground [&:has([role=checkbox])]:pe-0", className].filter(Boolean).join(" ")}
      {...props}
    />
  );
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      className={["p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pe-0", className].filter(Boolean).join(" ")}
      {...props}
    />
  );
}

function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return (
    <caption
      className={["mt-4 text-sm text-muted-foreground", className].filter(Boolean).join(" ")}
      {...props}
    />
  );
}

export { Table, TableHeader, TableBody, TableFooter, TableRow, TableHead, TableCell, TableCaption };