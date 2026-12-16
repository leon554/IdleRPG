import type { ReactNode } from "react";

type DataTableProps = {
    head: ReactNode[];
    children: ReactNode;
};

export function DataTable({ head, children }: DataTableProps) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
                <thead>
                    <tr className="border-b border-border text-xs uppercase tracking-wide text-textMuted">
                        {head.map((heading, index) => (
                            <th key={index} className="whitespace-nowrap px-2 py-2 font-medium">
                                {heading}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-border">{children}</tbody>
            </table>
        </div>
    );
}
