import type { ReactNode } from "react";
import { Card } from "./Card";
import { ErrorText } from "./ErrorText";
import { LoadingState } from "./LoadingState";

type QueryBoundaryProps<T> = {
    data: T | null;
    error: string | null;
    children: (data: T) => ReactNode;
};

export function QueryBoundary<T>({ data, error, children }: QueryBoundaryProps<T>) {
    if (data !== null) return children(data);
    return <Card>{error ? <ErrorText>{error}</ErrorText> : <LoadingState />}</Card>;
}
